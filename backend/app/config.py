import os
from pathlib import Path
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent
env_file = BASE_DIR / ".env"
load_dotenv(dotenv_path=env_file)


class Config:
    print(f"Loading configuration from: {env_file}")
    SECRET_KEY = os.getenv("SECRET_KEY")
    DATABASE_USER = os.getenv("POSTGRES_USER")
    DATABASE_PASSWORD = os.getenv("POSTGRES_PASSWORD")
    DATABASE_HOST = os.getenv("POSTGRES_HOST")
    DATABASE_PORT = os.getenv("POSTGRES_PORT")
    HOST_DB_PORT = os.getenv("HOST_DB_PORT")
    DATABASE_NAME = os.getenv("DATABASE_NAME")
    CLIENT_ID = os.getenv("GOOGLE_CLIENT_ID")
    CLIENT_SECRET = os.getenv("GOOGLE_CLIENT_SECRET")
    FRONTEND_URL = os.getenv("FRONTEND_URL")
    SQLALCHEMY_DATABASE_URI = f"postgresql://{DATABASE_USER}:{DATABASE_PASSWORD}@{DATABASE_HOST}:{DATABASE_PORT}/{DATABASE_NAME}"
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    SESSION_COOKIE_SAMESITE = "Lax"
    SESSION_COOKIE_SECURE = False
    UPLOAD_FOLDER = BASE_DIR / "static/uploads"
    REDIS_URL = os.getenv("REDIS_URL")
    Path(UPLOAD_FOLDER).mkdir(parents=True, exist_ok=True)

