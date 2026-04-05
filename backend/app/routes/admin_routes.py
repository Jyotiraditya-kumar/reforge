from functools import wraps
from flask import abort, jsonify, request, Blueprint
from flask_login import current_user,login_required
from app.models import db
from app.models.models import UserProblem, User, Problem, ReviewSession,Tag
from app.models.tasks import AI_Prompt, FlashcardTask, TaskStatus
from app.models.flash_cards import FlashcardList, Flashcard
import requests
from sqlalchemy import func, or_, text
from datetime import datetime, timedelta
import requests
from concurrent.futures import ThreadPoolExecutor
from flask import current_app
from app.utils.decorators import cache_response, de_cache
from app import redis as redis_client
admin_bp = Blueprint("api/admin", __name__)


def admin_required(f):

    @wraps(f)
    def decorated_function(*args, **kwargs):
        if not (current_user.is_authenticated and current_user.is_admin):
            abort(403)
        return f(*args, **kwargs)

    return decorated_function


@admin_bp.route("/problems", methods=["POST"])
@admin_required
def admin_add_problem():
    data = request.json
    new_problem = Problem(
        title=data["title"],
        link=data["link"],
        difficulty_id=data["difficulty_id"],
        is_blind75=data.get("is_blind75", False),
        is_neetcode150=data.get("is_neetcode150", False),
    )
    for tag_name in data.get("tags", []):
        tag = db.session.query(Tag).filter_by(name=tag_name).first() or Tag(
            name=tag_name
        )
        new_problem.tags.append(tag)
    db.session.add(new_problem)
    db.session.commit()
    return (jsonify({"message": "Problem added to global library"}), 201)


@admin_bp.route("/stats", methods=["GET"])
@admin_required
def get_system_stats():
    user_count = db.session.query(User).count()
    total_reviews = db.session.query(ReviewSession).count()
    return jsonify({"total_users": user_count, "system_throughput": total_reviews})


LEETCODE_GRAPHQL_URL = "https://leetcode.com/graphql"


@admin_bp.route("/search-leetcode", methods=["GET"])
@admin_required
def search_leetcode():
    query_str = request.args.get("query", "")
    graphql_query = {
        "query": "\n        query problemsetQuestionList($categorySlug: String, $limit: Int, $skip: Int, $filters: QuestionListFilterInput) {\n            problemsetQuestionList: questionList(categorySlug: $categorySlug, limit: $limit, skip: $skip, filters: $filters) {\n                total: totalNum\n                questions: data {\n                    title\n                    titleSlug\n                    difficulty\n                    topicTags { name }\n                }\n            }\n        }\n        ",
        "variables": {
            "categorySlug": "",
            "skip": 0,
            "limit": 10,
            "filters": {"searchKeywords": query_str},
        },
    }
    try:
        response = requests.post(LEETCODE_GRAPHQL_URL, json=graphql_query)
        data = response.json()
        raw_questions = data["data"]["problemsetQuestionList"]["questions"]
        existing_slugs = [
            p.link.split("/")[-1] for p in db.session.query(Problem).all()
        ]
        results = []
        for q in raw_questions:
            if q["titleSlug"] not in existing_slugs:
                results.append(
                    {
                        "title": q["title"],
                        "slug": q["titleSlug"],
                        "difficulty": q["difficulty"].upper(),
                        "tags": [t["name"] for t in q["topicTags"]],
                        "link": f"https://leetcode.com/problems/{q['titleSlug']}/",
                    }
                )
        return (jsonify({"results": results}), 200)
    except Exception as e:
        current_app.logger.error(e,exc_info=True)
        return (jsonify({"error": str(e)}), 500)




@admin_bp.route("/validate-links", methods=["GET"])
@admin_required
def validate_links():
    problems = db.session.query(Problem).all()
    broken_links = []

    def check_url(p):
        try:
            response = requests.head(p.link, timeout=5, allow_redirects=True)
            if response.status_code >= 400:
                return {"id": p.id, "title": p.title, "url": p.link, "status": response.status_code}
        except Exception:
            return {"id": p.id, "title": p.title, "url": p.link, "status": "Timeout/Error"}
        return None

    with ThreadPoolExecutor(max_workers=10) as executor:
        results = executor.map(check_url, problems)
        broken_links = [r for r in results if r is not None]

    return jsonify({"broken": broken_links})



@admin_bp.route("/dirty-data", methods=["GET"])
@admin_required
def get_dirty_data():
    dirty_problems = db.session.query(Problem).filter(
        or_(
            Problem.metadata_bag == None,
            ~Problem.metadata_bag.has_key('difficulty'),
            Problem.metadata_bag['difficulty'].astext == ''
        )
    ).all()

    return jsonify([{
        "id": p.id,
        "title": p.title,
        "workspace_id": p.workspace_id,
        "current_metadata": p.metadata_bag
    } for p in dirty_problems])


@admin_bp.route("/system-health", methods=["GET"])
@admin_required
def get_system_health():
    total_users = db.session.query(User).count()
    active_threshold = datetime.utcnow() - timedelta(minutes=15)
    currently_active = db.session.query(User).filter(
        User.last_seen >= active_threshold
    ).count()
    total_problems = db.session.query(Problem).count()
    
    total_reviews = db.session.query(ReviewSession).count()
    good_reviews = db.session.query(ReviewSession).filter(
        ReviewSession.rating.in_(['GOOD', 'EASY'])
    ).count()
    
    global_accuracy = (good_reviews / total_reviews * 100) if total_reviews > 0 else 0

    leach_problems = db.session.query(
        Problem.title,
        func.count(ReviewSession.id).label('fail_count')
    ).join(UserProblem, UserProblem.problem_id == Problem.id) \
     .join(ReviewSession, ReviewSession.user_problem_id == UserProblem.id) \
     .filter(ReviewSession.rating == 'AGAIN') \
     .group_by(Problem.id) \
     .order_by(text('fail_count DESC')) \
     .limit(5).all()

    return jsonify({
        "total_users": total_users,
        "total_problems": total_problems,
        "global_accuracy": f"{int(global_accuracy)}%",
        "top_leaches": [{"title": p.title, "fails": p.fail_count} for p in leach_problems]
    })



@admin_bp.route('/neural/prompts', methods=['GET'])
@admin_required
@cache_response(timeout=6000) 
def get_prompts():
    prompts = db.session.query(AI_Prompt).filter(AI_Prompt.is_active == True).all()
    return jsonify([p.to_dict() for p in prompts])

@admin_bp.route('/neural/tasks', methods=['GET'])
@admin_required
def get_tasks():
    tasks = db.session.query(FlashcardTask).order_by(FlashcardTask.created_at.desc()).all()
    return jsonify([t.to_dict() for t in tasks])

@admin_bp.route('/neural/tasks', methods=['POST'])
@admin_required
def create_task():
    data = request.get_json()
    is_custom = data.get('is_custom', False)    
    if is_custom:
        custom_config = data.get('custom_config', {})
        persona = custom_config.get('persona', 'Act as a technical educator.')
        topics = ", ".join(custom_config.get('topics', []))
        subject = data.get('subject')
        final_prompt = (
            f"Task: Generate 30 technical flashcards for {subject}.\n"
            f"Must Include: {topics}\n\n"
            f"Output Requirement: Return ONLY a JSON object with 'cards' array "
            f"containing 'front', 'back', and 'tags' fields. Use LaTeX for formulas."
        )
        prompt_id = data.get('prompt_id') 
        prompt_text=final_prompt
    else:
        prompt_template = db.session.get(AI_Prompt, data.get('prompt_id'))
        if not prompt_template:
            return jsonify({"error": "Prompt template not found"}), 404
        try:
            prompt_text = prompt_template.template
        except KeyError:
            prompt_text = prompt_template.template.replace("{subject}", subject)
            
        prompt_id = prompt_template.id
        persona = prompt_template.persona

    new_task = FlashcardTask(
        workspace_id=data.get('workspace_id'),
        prompt_id=prompt_id,
        prompt=prompt_text,
        persona=persona,
        list_metadata=data.get('list_metadata'),
        status=TaskStatus.PENDING
    )

    db.session.add(new_task)
    db.session.commit()
    redis_client.lpush("gemini_task_queue", new_task.id)

    return jsonify(new_task.to_dict()), 201

@admin_bp.route('/workspaces/<int:ws_id>/lists', methods=['GET'])
@admin_required
@cache_response(timeout=6000)
def get_workspace_lists(ws_id):
    from app.models.flash_cards import FlashcardList 
    lists = db.session.query(FlashcardList).filter(FlashcardList.workspace_id == ws_id).all()
    return jsonify([{"id": l.id, "name": l.name} for l in lists])



@admin_bp.route('/neural/tasks/<int:task_id>/commit', methods=['POST'])
@admin_required
@de_cache("/flashcards/list/*/cards*")  
@de_cache("/flashcards/tags/global*")
@de_cache("/workspaces/*/flashcard-lists*")
def commit_task(task_id):
    task = db.session.get(FlashcardTask, task_id)
    
    if not task or task.status != TaskStatus.COMPLETED:
        return jsonify({"error": "Task not ready for commitment"}), 400

    if not task.result_json or 'cards' not in task.result_json:
        return jsonify({"error": "No cards found in task results"}), 400
    try:
        metadata = task.list_metadata  
        target_list_id = None
        if metadata.get('mode') == 'new':
            new_list = FlashcardList(
                name=metadata.get('list_name'),
                workspace_id=task.workspace_id,
                description=task.result_json.get('description', None)
            )
            db.session.add(new_list)
            db.session.flush()  
            target_list_id = new_list.id
        else:
            target_list_id = metadata.get('list_id')

        cards_to_create = []
        for card_data in task.result_json['cards']:
            new_card = Flashcard(
                list_id=target_list_id,
                front=card_data.get('front'),
                back=card_data.get('back'),
                tags=card_data.get('tags', [])
            )
            cards_to_create.append(new_card)
        
        db.session.add_all(cards_to_create)
        task.status = TaskStatus.ARCHIVED 
        db.session.commit()
        return jsonify({
            "message": f"Successfully integrated {len(cards_to_create)} cards.",
            "list_id": target_list_id
        })

    except Exception as e:
        db.session.rollback()
        current_app.logger.error(f"Commit Error: {str(e)}")
        return jsonify({"error": "Failed to integrate data into database"}), 500



@admin_bp.route('/neural/prompts', methods=['POST'])
@admin_required
def create_ai_prompt():
    data = request.get_json()
    if not data.get('name') or not data.get('template'):
        return jsonify({"error": "Missing template metadata"}), 400

    new_prompt = AI_Prompt(
        name=data.get('name'),
        template=data.get('template'),
        is_active=data.get('is_active', True)
    )
    
    db.session.add(new_prompt)
    try:
        db.session.commit()
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": "Prompt name must be unique"}), 409

    return jsonify(new_prompt.to_dict()), 201



@admin_bp.route('/purge-cache', methods=['POST'])
@login_required
def purge_system_cache():
    if not current_user.is_admin:
        return jsonify({"error": "Unauthorized"}), 403    
    data = request.get_json() or {}
    pattern = data.get('pattern') 

    try:
        if pattern:
            # Targeted Purge
            count = 0
            for key in redis_client.scan_iter(match=pattern):
                redis_client.delete(key)
                count += 1
            return jsonify({"message": f"Purged {count} keys matching pattern."}), 200
        else:
            redis_client.flushdb()
            return jsonify({"message": "Redis Cache Cleared."}), 200
            
    except Exception as e:
        return jsonify({"error": str(e)}), 500