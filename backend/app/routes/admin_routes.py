from functools import wraps
from flask import abort, jsonify, request, Blueprint
from flask_login import current_user,login_required
from app.models import db
from app.models.models import UserProblem, User, Problem, ReviewSession,Tag
import requests
from sqlalchemy import func, or_, text
from datetime import datetime, timedelta
import requests
from concurrent.futures import ThreadPoolExecutor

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