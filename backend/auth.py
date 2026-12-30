from functools import wraps
import hmac

from flask import (
    Blueprint,
    current_app,
    jsonify,
    request,
    session,
)
from werkzeug.security import check_password_hash


admin_auth = Blueprint("admin_auth", __name__)


def admin_required(view):
    """Protect backend routes that require an admin session."""

    @wraps(view)
    def wrapped_view(*args, **kwargs):
        if not session.get("admin_username"):
            return jsonify({
                "authenticated": False,
                "message": "Administrator login required."
            }), 401

        return view(*args, **kwargs)

    return wrapped_view


@admin_auth.route("/api/admin/session", methods=["GET"])
def check_admin_session():
    username = session.get("admin_username")

    if not username:
        return jsonify({
            "authenticated": False,
            "user": None
        }), 200

    return jsonify({
        "authenticated": True,
        "user": {
            "username": username
        }
    }), 200


@admin_auth.route("/api/admin/login", methods=["POST"])
def admin_login():
    data = request.get_json(silent=True) or {}

    username = data.get("username")
    password = data.get("password")

    if not isinstance(username, str) or not isinstance(password, str):
        return jsonify({
            "authenticated": False,
            "message": "Please enter a valid username and password."
        }), 400

    expected_username = current_app.config.get("ADMIN_USERNAME")
    password_hash = current_app.config.get("ADMIN_PASSWORD_HASH")

    if not expected_username or not password_hash:
        current_app.logger.error("Admin credentials are not configured.")
        return jsonify({
            "authenticated": False,
            "message": "Admin authentication is not configured."
        }), 503

    username_valid = hmac.compare_digest(
        username,
        expected_username
    )

    password_valid = check_password_hash(
        password_hash,
        password
    )

    if not (username_valid and password_valid):
        return jsonify({
            "authenticated": False,
            "message": "Incorrect username or password."
        }), 401

    # Clear old session data before creating the admin session.
    session.clear()
    session.permanent = True
    session["admin_username"] = expected_username

    return jsonify({
        "authenticated": True,
        "user": {
            "username": expected_username
        },
        "message": "Login successful."
    }), 200


@admin_auth.route("/api/admin/logout", methods=["POST"])
def admin_logout():
    session.clear()

    return jsonify({
        "authenticated": False,
        "message": "Logged out successfully."
    }), 200
    
