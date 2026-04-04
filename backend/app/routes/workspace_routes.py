from flask import Blueprint, request, jsonify
from app.models import db
from app.models.models import Workspace, Grouping, Tag, Problem,UserWorkspaceSetting
from app.models.flash_cards import FlashcardList, Flashcard
from sqlalchemy import or_,func
from flask_login import current_user
from app.utils.decorators import cache_response, de_cache

workspace_bp = Blueprint('api/workspaces', __name__)


@workspace_bp.route('/<int:ws_id>', methods=['GET'])
@cache_response(timeout=6000)
def get_workspace_details(ws_id):
    ws = db.session.get(Workspace, ws_id)
    if not ws:
        return jsonify({"error": "Sector not found"}), 404
    final_config = ws.config.copy() if ws.config else {}
    personal = db.session.get(UserWorkspaceSetting, (current_user.id, ws_id))
    if personal and personal.personal_config:
        final_config.update(personal.personal_config)

    return jsonify({
        "id": ws.id,
        "name": ws.name,
        "key": ws.key,
        "config": final_config,
        "is_public": ws.user_id is None,
        "has_personal_overrides": personal is not None
    })

@workspace_bp.route('/all', methods=['GET'])
@cache_response(timeout=6000)
def get_all_workspaces():
    workspaces = db.session.query(Workspace).filter(
        or_(Workspace.user_id == current_user.id, Workspace.user_id == None)
    ).all()
    
    results = []
    for ws in workspaces:
        personal = db.session.get(UserWorkspaceSetting, (current_user.id, ws.id))
        display_config = ws.config.copy() if ws.config else {}
        if personal and personal.personal_config:
            display_config.update(personal.personal_config)
            
        results.append({
            "id": ws.id,
            "name": ws.name,
            "key": ws.key,
            "config": display_config
        })
        
    return jsonify(results)

@workspace_bp.route('/<int:ws_id>/groupings', methods=['GET'])
@cache_response(timeout=6000)
def get_hierarchy(ws_id):
    all_groups = db.session.query(Grouping).filter_by(workspace_id=ws_id).all()
    
    nodes = {g.id: {"id": g.id, "name": g.name, "children": []} for g in all_groups}
    tree = []

    for g in all_groups:
        if g.parent_id:
            parent = nodes.get(g.parent_id)
            if parent:
                parent["children"].append(nodes[g.id])
        else:
            tree.append(nodes[g.id])
            
    return jsonify(tree)

@workspace_bp.route('/<int:ws_id>/tags', methods=['GET'])
@cache_response(timeout=6000)
def get_workspace_tags(ws_id):
    workspace = db.session.get(Workspace, ws_id)
    if not workspace:
        return jsonify({"error": "Sector not found"}), 404

    config = workspace.config.copy() if workspace.config else {}
    personal = db.session.get(UserWorkspaceSetting, (current_user.id, ws_id))
    
    if personal and personal.personal_config:
        config.update(personal.personal_config)

    grouping_id = request.args.get('grouping_id', type=int)
    
    relevant_group_ids = []
    if grouping_id:
        relevant_group_ids.append(grouping_id)
        children = db.session.query(Grouping.id).filter(Grouping.parent_id == grouping_id).all()
        relevant_group_ids.extend([c[0] for c in children])

    tag_query = db.session.query(Tag).filter(Tag.workspace_id == ws_id)
    if grouping_id:
        tag_query = tag_query.join(Tag.problems).join(Problem.groupings).filter(Grouping.id.in_(relevant_group_ids))
    
    all_filters = [t.to_dict() for t in tag_query.distinct().order_by(Tag.name).all()]

    virtual_defs = config.get('virtual_filters', [])
    for v_def in virtual_defs:
        path = v_def.get('path')
        tag_type = v_def.get('tag_type')
        
        meta_query = db.session.query(
            func.distinct(Problem.metadata_bag[path].astext)
        ).filter(Problem.workspace_id == ws_id)
        
        if grouping_id:
            meta_query = meta_query.join(Problem.groupings).filter(Grouping.id.in_(relevant_group_ids))
            
        values = meta_query.all()
        
        for v in values:
            if v[0] is not None and v[0] != "":
                all_filters.append({
                    "id": f"v-{tag_type}-{v[0]}", 
                    "name": str(v[0]), 
                    "tag_type": tag_type
                })

    return jsonify(all_filters)



@workspace_bp.route('/create', methods=['POST'])
@de_cache("/workspaces/all*")
def create_workspace():
    data = request.get_json()
    name = data.get('name')
    key=data.get('key')
    config=data.get('config')

    new_ws = Workspace(
        name=name,
        user_id=current_user.id,
        key=key,
        config=config)
    

    db.session.add(new_ws)
    db.session.commit()

    return jsonify({"message": "Workspace initialized", "id": new_ws.id}), 201





@workspace_bp.route('/<int:ws_id>/config', methods=['PATCH'])
@de_cache("/workspaces/{ws_id}*") # Clears specific workspace details and 'all' list
@de_cache("/workspaces/all*")
def update_workspace_config(ws_id):
    ws = db.session.get(Workspace, ws_id)
    if not ws:
        return jsonify({"error": "Sector not found"}), 404
        
    data = request.get_json()
    new_config = data.get('config')
    
    if not new_config:
        return jsonify({"error": "No configuration provided"}), 400

    if ws.user_id == current_user.id:
        current_config = ws.config or {}
        ws.config = {**current_config, **new_config}
    
    else:
        personal = db.session.get(UserWorkspaceSetting, (current_user.id, ws_id))
        if not personal:
            personal = UserWorkspaceSetting(user_id=current_user.id, workspace_id=ws_id)
            db.session.add(personal)
            
        current_personal_config = personal.personal_config or {}
        personal.personal_config = {**current_personal_config, **new_config}
        personal.last_accessed_at = db.func.now()

    try:
        db.session.commit()
        return jsonify({"message": "Neural configuration synchronized"}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 500
    

@workspace_bp.route('/<int:ws_id>/flashcard-lists', methods=['GET'])
@cache_response(timeout=3600)
def get_flashcard_lists(ws_id):
    lists = db.session.query(FlashcardList).filter(FlashcardList.workspace_id == ws_id).all()
    
    return jsonify([{
        "id": l.id,
        "name": l.name,
        "description": l.description,
        "card_count": len(l.cards) 
    } for l in lists])



@workspace_bp.route('/<int:ws_id>/flashcard-lists', methods=['POST'])
@de_cache("/workspaces/{ws_id}/flashcard-lists*")
def create_flashcard_list(ws_id):
    data = request.get_json()
    
    if not data or not data.get('name'):
        return jsonify({"error": "Deck name is required"}), 400
        
    new_list = FlashcardList(
        name=data.get('name'),
        description=data.get('description'),
        workspace_id=ws_id
    )
    
    db.session.add(new_list)
    db.session.commit()
    
    return jsonify({
        "data":{"id": new_list.id,
        "name": new_list.name,
        "description": new_list.description,
        "card_count": len(new_list.cards) },
        "message": "Vault initialized"
    }), 201


