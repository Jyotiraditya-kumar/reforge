from flask_login import LoginManager
from flask_migrate import Migrate
from authlib.integrations.flask_client import OAuth
from flask_cors import CORS
from app.config import Config
from flask_redis import FlaskRedis


login_manager = LoginManager()

redis = FlaskRedis()

oauth = OAuth()
oauth.register(
        name="google",
        client_id=Config.CLIENT_ID,
        client_secret=Config.CLIENT_SECRET,
        server_metadata_url="https://accounts.google.com/.well-known/openid-configuration",
        client_kwargs={"scope": "openid email profile"},
    )



naming_convention = {
    "fk": "fk_%(table_name)s_%(column_0_name)s_%(referred_table_name)s",
    "pk": "pk_%(table_name)s",
    "ix": "ix_%(column_0_label)s",
    "uq": "uq_%(table_name)s_%(column_0_name)s",
    "ck": "ck_%(table_name)s_%(column_0_name)s",
}
migrate = Migrate(compare_type=True, naming_convention=naming_convention)



cors=CORS(
        supports_credentials=True, 
        origins=["http://localhost:5173"], 
        allow_headers=["Content-Type", "Authorization"],
        methods=["GET", "POST", "PUT", "DELETE", "OPTIONS",'PATCH']
     )  