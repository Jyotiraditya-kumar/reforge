from sqlalchemy import func, text,cast,case
from flask import Blueprint, jsonify, request
from flask_login import login_required, current_user
from datetime import datetime, timedelta, timezone
from datetime import date
from app.models import db
from app.models.models import (
    UserProblem,
    Problem,
    User,
    ReviewSession,Workspace,UserWorkspaceSetting
)
from app.config import Config
import json

user_api_bp = Blueprint("api/user", __name__)
from werkzeug.utils import secure_filename
import os


@user_api_bp.route("/profile", methods=["POST"])
@login_required
def update_profile():
    password = request.form.get("password")
    name = request.form.get("name")
    print(request.form, request.files)
    if password:
        current_user.set_password(password)
    if name:
        current_user.name = name
    prefs = current_user.preferences.copy()
    p = json.loads(request.form.get("preferences"))
    prefs["has_leetcode_plus"] = p.get("has_leetcode_plus") in ["true", True]
    prefs["fallback_provider"] = p.get("fallback_provider")
    prefs["revision_intervals"] = p.get("revision_intervals")
    prefs["landing_page"] = json.loads(request.form.get("landing_page"))
    current_user.preferences = prefs
    if "profile_pic" in request.files:
        file = request.files["profile_pic"]
        if file:
            filename = secure_filename(f"user_{current_user.id}_{file.filename}")
            print(Config.UPLOAD_FOLDER)
            file_path = os.path.join(Config.UPLOAD_FOLDER, filename)
            file.save(file_path)
            current_user.profile_picture = f"static/uploads/{filename}"
    db.session.commit()
    return (jsonify(current_user.to_dict()), 200)


@user_api_bp.route("/activity")
@login_required
def get_activity():
    query = text(f"""with problem_first_solved_by_user as (
            select
                user_problem_id,
                min(reviewed_at)::date as first_review_date
            from
                review_sessions rs join user_problems up on
                rs.user_problem_id = up.id where up.user_id = :user_id
            group by
                1)
            ,
            review_with_first_date as (
            select
                distinct rs.user_problem_id,
                rs.reviewed_at::date,
                fs.first_review_date
            from
                review_sessions rs
            join problem_first_solved_by_user fs on
                rs.user_problem_id = fs.user_problem_id and rs.reviewed_at::date >= now()::date - interval '60 days'
            )

            ,data as (
            select
                    reviewed_at,
                    sum (case
                        reviewed_at = first_review_date when true then 1
                    else 0
                end ) as new,
                    sum (case
                        reviewed_at = first_review_date when true then 0
                    else 1
                end ) as revision,
                    count(*) as total
            from
                    review_with_first_date
            group by
                1) 
                    select
                *
            from
                data""")
    results = db.session.execute(query, {"user_id": current_user.id}).fetchall()
    formatted_results = [
        {
            "date": str(r.reviewed_at),
            "total_count": r.total,
            "new_count": r.new,
            "revision_count": r.revision,
        }
        for r in results
    ]
    print(formatted_results)
    return jsonify(formatted_results)




@user_api_bp.route("/dashboard", methods=["GET"])
@login_required
def get_dashboard_stats():
    user_id = current_user.id
    now = datetime.now(timezone.utc)
    today_date = now.date()

    sector_raw = db.session.query(
        Workspace.id,
        Workspace.name,
        Workspace.key,
        func.count(UserProblem.id).label('solved_count'),
        func.count(case(((UserProblem.next_review < now), 1))).label('overdue_count')
    ).join(Problem, Problem.workspace_id == Workspace.id) \
     .join(UserProblem, UserProblem.problem_id == Problem.id) \
     .filter(UserProblem.user_id == user_id) \
     .group_by(Workspace.id).all()

    sectors = []
    for s in sector_raw:
        total_in_ws = db.session.query(func.count(Problem.id)).filter(Problem.workspace_id == s.id).scalar() or 0
        sectors.append({
            "id": s.id,
            "name": s.name,
            "key": s.key,
            "progress": s.solved_count,
            "total": total_in_ws,
            "overdue": s.overdue_count
        })

    dsa_lists = []
    dsa_exists = any(s['key'].lower() == 'dsa' for s in sectors)
    
    if dsa_exists:
        b75_count = db.session.query(UserProblem).join(Problem).filter(
            UserProblem.user_id == user_id, 
            Problem.metadata_bag['is_blind75'].astext == 'true'
        ).count()
        
        nc150_count = db.session.query(UserProblem).join(Problem).filter(
            UserProblem.user_id == user_id, 
            Problem.metadata_bag['is_neetcode150'].astext == 'true'
        ).count()
        
        dsa_lists = [
            {"name": "Blind 75", "progress": b75_count, "total": 75, "color": "bg-orange-500"},
            {"name": "NeetCode 150", "progress": nc150_count, "total": 150, "color": "bg-blue-600"}
        ]

    diff_stats = db.session.query(
        Problem.metadata_bag['difficulty'].astext.label('diff'),
        func.count(UserProblem.id)
    ).join(UserProblem, UserProblem.problem_id == Problem.id) \
     .filter(UserProblem.user_id == user_id) \
     .group_by('diff').all()
    
    distribution = {str(name).upper(): count for name, count in diff_stats if name}

    review_dates = (
        db.session.query(db.func.date(ReviewSession.reviewed_at).label('d'))
        .join(UserProblem)
        .filter(UserProblem.user_id == user_id)
        .group_by('d')
        .order_by(db.desc('d'))
        .all()
    )

    streak = 0
    if review_dates:
        dates = [d[0] if isinstance(d[0], date) else datetime.strptime(str(d[0]), '%Y-%m-%d').date() for d in review_dates]
        if dates[0] == today_date or dates[0] == today_date - timedelta(days=1):
            streak = 1
            for i in range(len(dates) - 1):
                if (dates[i] - dates[i+1]).days == 1:
                    streak += 1
                else:
                    break

    total_sessions = db.session.query(ReviewSession).join(UserProblem).filter(UserProblem.user_id == user_id).count()
    good_sessions = db.session.query(ReviewSession).join(UserProblem).filter(
        UserProblem.user_id == user_id, 
        ReviewSession.rating.in_(['GOOD', 'EASY'])
    ).count()
    
    accuracy = f"{int((good_sessions / total_sessions * 100))}%" if total_sessions > 0 else "0%"

    return jsonify({
        "stats": {
            "total_solved": sum(s['progress'] for s in sectors),
            "overdue": sum(s['overdue'] for s in sectors),
            "streak": f"{streak} Days",
            "accuracy": accuracy,
        },
        "sectors": sectors,
        "dsa_lists": dsa_lists,
        "distribution": distribution
    })