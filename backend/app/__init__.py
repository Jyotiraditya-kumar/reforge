from flask import Flask, session
from flask_cors import CORS
from flask_migrate import Migrate
from flask_login import LoginManager,current_user
from .models import db, User
from .config import Config
from authlib.integrations.flask_client import OAuth
from pathlib import Path
from app.extensions import cors,oauth,migrate,login_manager




def create_app():
    app = Flask(__name__)
    @app.before_request
    def before_request():
        if current_user.is_authenticated:
            current_user.ping()
      
    app.config.from_object(Config)
    db.init_app(app)
    oauth.init_app(app)
    cors.init_app(app)
    migrate.init_app(app, db, render_as_batch=True, compare_type=True)

    login_manager.init_app(app)
    login_manager.login_view = "api.auth.login"

    @login_manager.user_loader
    def load_user(user_id):
        return db.session.get(User, int(user_id))

    from app.routes.problem_routes import problems_bp as api_bp
    from app.routes.auth import auth_bp
    from app.routes.user import user_api_bp
    from app.routes.admin_routes import admin_bp
    from app.routes.forge_routes import forge_bp
    from app.routes.workspace_routes import workspace_bp
    from app.routes.ingest import ingest_bp



    app.register_blueprint(api_bp, url_prefix="/api/problems")
    app.register_blueprint(auth_bp, url_prefix="/api/auth")
    app.register_blueprint(forge_bp, url_prefix="/api/forge")
    app.register_blueprint(workspace_bp, url_prefix="/api/workspaces")
    app.register_blueprint(user_api_bp, url_prefix="/api/user")
    app.register_blueprint(admin_bp, url_prefix="/api/admin")
    app.register_blueprint(ingest_bp, url_prefix="/api/ingest")
    return app
