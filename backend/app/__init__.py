from flask import Flask, session
from flask_login import current_user
from app.models import db
from app.models.models import User
from app.models import flash_cards
from app.models import tasks
from app.config import Config
from app.extensions import cors,oauth,migrate,login_manager,redis
from werkzeug.middleware.proxy_fix import ProxyFix
from app.services.logger import setup_logger
from app.services.error_handler import register_error_handlers



def create_app():
    app = Flask(__name__)
    app.logger = setup_logger('Reforge API')
    register_error_handlers(app)
    app.wsgi_app = ProxyFix(app.wsgi_app, x_proto=1, x_host=1)
    @app.before_request
    def before_request():
        if current_user.is_authenticated:
            current_user.ping()
      
    app.config.from_object(Config)
    db.init_app(app)
    oauth.init_app(app)
    cors.init_app(app)
    migrate.init_app(app, db, render_as_batch=True, compare_type=True)    
    redis.init_app(app)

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
    from app.routes.flashcards import flashcards_bp



    app.register_blueprint(api_bp, url_prefix="/api/problems")
    app.register_blueprint(auth_bp, url_prefix="/api/auth")
    app.register_blueprint(forge_bp, url_prefix="/api/forge")
    app.register_blueprint(workspace_bp, url_prefix="/api/workspaces")
    app.register_blueprint(user_api_bp, url_prefix="/api/user")
    app.register_blueprint(admin_bp, url_prefix="/api/admin")
    app.register_blueprint(ingest_bp, url_prefix="/api/ingest")
    app.register_blueprint(flashcards_bp, url_prefix="/api/flashcards")
    return app
