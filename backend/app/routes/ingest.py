from flask import request, jsonify,Blueprint,current_app
from flask_login import login_required
from app import db
from app.models.models import Workspace, Grouping, Tag, Problem, UserProblem
from app.services.scrapers import GateOverflowService

ingest_bp = Blueprint('api/ingest', __name__)


scraper_service = GateOverflowService()



def get_or_create_grouping(name, workspace_id, parent_id=None):
    if not name: return None
    grouping = db.session.query(Grouping).filter_by(
        name=name, workspace_id=workspace_id, parent_id=parent_id
    ).first()
    if not grouping:
        grouping = Grouping(name=name, workspace_id=workspace_id, parent_id=parent_id)
        db.session.add(grouping)
        db.session.flush()
    return grouping

def get_or_create_tag(name, workspace_id, tag_type="topic"):
    """Scopes tags to the specific workspace and identifies type (topic/company)."""
    tag = db.session.query(Tag).filter_by(name=name, workspace_id=workspace_id, tag_type=tag_type).first()
    if not tag:
        tag = Tag(name=name, workspace_id=workspace_id, tag_type=tag_type)
        db.session.add(tag)
        db.session.flush()
    return tag



@ingest_bp.route('/gate/preview', methods=['POST'])
@login_required
def preview_gate():
    tag = request.json.get('tag') 
    type_json=request.json.get('type')
    type=type_json.get('type')
    cookies=type_json.get('cookies')
    if not tag:
        return jsonify({"error": "Tag required"}), 400
        
    problems = scraper_service.scrape_tag(tag, pages=4,cookie_str=cookies)
    return jsonify(problems)

@ingest_bp.route('/gate/commit', methods=['POST'])
@login_required
def commit_gate():
    data = request.json
    workspace_id = data.get('workspace_id')
    selected_problems = data.get('problems', [])
    
    count = 0

    for p_data in selected_problems:
        subject_grp = get_or_create_grouping(p_data['subject'], workspace_id)
        
        new_p = Problem(
            workspace_id=workspace_id,
            title=p_data['title'],
            link=p_data['url'],
            metadata_bag=p_data.get('metadata_bag', {})
        )
        if subject_grp and subject_grp not in new_p.groupings:
            new_p.groupings.append(subject_grp)
        raw_tags = p_data.get('tags') or p_data.get('metadata_bag', {}).get('tags', [])
        for tag_name in raw_tags:
            tag_obj = get_or_create_tag(
                name=tag_name, 
                workspace_id=workspace_id, 
                tag_type="topic"
            )
            if tag_obj not in new_p.tags:
                new_p.tags.append(tag_obj)

        db.session.add(new_p)
        count += 1
    
    try:
        db.session.commit()
        return jsonify({
            "status": "success", 
            "message": f"Secured {count} problems and their tags in the Vault",
            "count": count
        }), 201
    except Exception as e:
        db.session.rollback()
        current_app.logger.error(f"Bulk commit failed: {str(e)}")
        return jsonify({"error": "Bulk commit failed", "details": str(e)}), 500