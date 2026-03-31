from flask import Blueprint, request, jsonify
from app.models import db
from app.models.models import Problem, User, UserProblem
from datetime import datetime, timedelta, timezone
from flask_login import login_user, logout_user, login_required, current_user
from app import oauth
from flask import current_app, url_for, redirect

auth_bp = Blueprint("api/auth", __name__)


@auth_bp.route("/me", methods=["GET"])
def me():
    if not current_user.is_authenticated:
        return (jsonify({"msg": "Not logged in"}), 401)
    user = current_user
    return jsonify(
        {
            "id": user.id,
            "username": user.username,
            "name": user.name,
            "is_admin": user.is_admin,
            "profile_picture": user.profile_picture,
            "preferences": user.preferences,
        }
    )


@auth_bp.route("/register", methods=["POST"])
def register():
    data = request.json
    if db.session.query(User).filter_by(username=data["username"]).first():
        return (jsonify({"msg": "User already exists"}), 400)
    user = User(username=data["username"])
    user.set_password(data["password"])
    db.session.add(user)
    db.session.commit()
    login_user(user)
    return (jsonify({"msg": "User created"}), 201)


@auth_bp.route("/login", methods=["POST"])
def login():
    data = request.json
    print("data", data)
    user = db.session.query(User).filter_by(username=data["username"]).first()
    if user and user.check_password(data["password"]):
        login_user(user)
        return jsonify(
            {
                "id": user.id,
                "username": user.username,
                "name": user.name,
                "is_admin": user.is_admin,
                "profile_picture": user.profile_picture,
                "preferences": user.preferences,
            }
        )
    return (jsonify({"msg": "Bad username or password"}), 401)


import os
from flask import url_for

@auth_bp.route("/login/google")
def google_login():
    callback_path = url_for("api/auth.google_callback", _external=False)
    base_url = os.getenv("FRONTEND_URL")
    if base_url:
        redirect_uri = f"{base_url.rstrip('/')}{callback_path}"
    else:
        redirect_uri = url_for("api/auth.google_callback", _external=True)
    return oauth.google.authorize_redirect(redirect_uri)


@auth_bp.route("/google-login-callback")
def google_callback():
    try:
        token = oauth.google.authorize_access_token()
    except Exception as e:
        return (f"Authentication failed: {str(e)}", 400)
    user_info = token.get("userinfo")
    if not user_info:
        return ("No user info received from Google", 400)
    user = db.session.query(User).filter_by(username=user_info["email"]).first()
    if not user:
        user = User(username=user_info["email"])
        user.set_password(user_info["email"])
        db.session.add(user)
    user.name = user_info.get("name", user_info["email"].split("@")[0])
    user.profile_picture = user_info.get("picture", None)
    db.session.commit()
    login_user(user)
    frontend_url = current_app.config.get("FRONTEND_URL")
    return redirect(frontend_url)


@auth_bp.route("/logout", methods=["POST"])
def logout():
    logout_user()
    return jsonify({"msg": "Logout successful"})
