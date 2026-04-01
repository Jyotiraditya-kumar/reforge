from app.models.models import UserProblem, ReviewSession,Problem
from datetime import datetime, timezone, timedelta
from flask import Blueprint, request, jsonify
from app import db
from flask_login import current_user

forge_bp = Blueprint('api/forge', __name__)



def calculate_next_interval(current_interval, rating):
    "Modified SM-2 Logic for Programmer Mastery"
    if rating == "AGAIN":
        return current_user.preferences.get("revision_intervals", {}).get("hard", 3)
    if rating == "HARD":
        return current_user.preferences.get("revision_intervals", {}).get("medium", 7)
    if rating == "GOOD":
        return current_user.preferences.get("revision_intervals", {}).get("easy", 15)
    return 7



@forge_bp.route('/review/<int:problem_id>', methods=['POST'])
def submit_problem_review(problem_id):
    RATING_DIFFICULTY_MAP = {"AGAIN": "HARD", "HARD": "MEDIUM", "GOOD": "EASY"}
    data = request.json
    rating = data.get("rating")
    new_note = data.get("note")
    user_problem = (
        db.session.query(UserProblem)
        .filter_by(problem_id=problem_id, user_id=current_user.id)
        .first()
    )
    if not user_problem:
        user_problem = UserProblem(
            user_id=current_user.id,
            problem_id=problem_id,
            status="Tried",
            current_interval=0,
            total_reviews=0,
        )
        db.session.add(user_problem)
        db.session.flush()
    if new_note is not None:
        user_problem.note = new_note
    new_interval = calculate_next_interval(user_problem.current_interval, rating)
    now = datetime.now(timezone.utc)
    next_date = now + timedelta(days=new_interval)
    new_session = ReviewSession(
        user_problem_id=user_problem.id,
        rating=rating,
        reviewed_at=now,
        session_note=new_note,
    )
    user_problem.total_reviews += 1
    user_problem.last_reviewed = now
    user_problem.next_review = next_date
    user_problem.current_interval = new_interval
    if (
        rating == "GOOD"
        and user_problem.user_difficulty == "EASY"
        and (user_problem.total_reviews >= 3)
    ):
        user_problem.status = "Mastered"
    elif now > next_date:
        user_problem.status = "Overdue"
    else:
        user_problem.status = "Completed"
    user_problem.user_difficulty = RATING_DIFFICULTY_MAP[rating]
    db.session.add(new_session)
    db.session.commit()
    full_data = user_problem.problem.to_dict()
    full_data.update(user_problem.to_dict())
    return (jsonify(full_data), 200)

@forge_bp.route('/due', methods=['GET'])
def get_due_problems():
    ws_id = request.args.get('workspace_id', type=int)
    now = datetime.now(timezone.utc)
    
    query = db.session.query(UserProblem).filter(UserProblem.next_review <= now)
    
    if ws_id:
        query = query.join(Problem).filter(Problem.workspace_id == ws_id)
        
    due = query.all()
    return jsonify([d.to_dict() for d in due])