import os
from datetime import timedelta
from pathlib import Path

from dotenv import load_dotenv
from flask import Flask, jsonify

from auth import admin_auth
from projects import projects_api
from ai_summary import ai_summary_api
import database

# Load the backend's private environment file.
load_dotenv(Path(__file__).with_name(".env"))

app = Flask(__name__)

secret_key = os.getenv("SECRET_KEY")

if not secret_key:
    raise RuntimeError("SECRET_KEY is missing from backend/.env")


app.config.update(
    SECRET_KEY=secret_key,
    MAX_CONTENT_LENGTH=55 * 1024 * 1024,

    ADMIN_USERNAME=os.getenv("ADMIN_USERNAME"),
    ADMIN_PASSWORD_HASH=os.getenv("ADMIN_PASSWORD_HASH"),

    SESSION_COOKIE_HTTPONLY=True,
    SESSION_COOKIE_SAMESITE="Lax",
    SESSION_COOKIE_SECURE=(
        os.getenv("COOKIE_SECURE", "false").lower() == "true"
    ),

    PERMANENT_SESSION_LIFETIME=timedelta(hours=8),
)


# Initialize PostgreSQL schema and import the existing JSON project data once.
if os.getenv("DATABASE_URL"):
    database.init_db()

# Register administrator authentication routes.
app.register_blueprint(admin_auth)
app.register_blueprint(projects_api)
app.register_blueprint(ai_summary_api)

@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({
        "success": True,
        "message": "ML Lab Flask API is running."
    }), 200


if __name__ == "__main__":
    app.run(
        host="127.0.0.1",
        port=5000,
        debug=True
    )
    
