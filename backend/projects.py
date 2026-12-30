import json
import os
import re
import tempfile
from pathlib import Path

from flask import Blueprint, jsonify, request

from auth import admin_required


projects_api = Blueprint("projects_api", __name__)

DATA_FILE = Path(__file__).parent / "data" / "projects.json"

ALLOWED_CATEGORIES = {
    "Regression",
    "Classification",
    "Clustering",
}


def read_projects():
    DATA_FILE.parent.mkdir(parents=True, exist_ok=True)

    if not DATA_FILE.exists():
        return []

    try:
        with DATA_FILE.open("r", encoding="utf-8") as file:
            data = json.load(file)

        if not isinstance(data, list):
            raise ValueError("Projects data must be a list.")

        return data

    except (json.JSONDecodeError, OSError, ValueError):
        raise RuntimeError("Could not read projects.json.")


def write_projects(projects):
    DATA_FILE.parent.mkdir(parents=True, exist_ok=True)

    temporary_path = None

    try:
        with tempfile.NamedTemporaryFile(
            mode="w",
            encoding="utf-8",
            dir=DATA_FILE.parent,
            delete=False,
        ) as file:
            json.dump(projects, file, indent=2, ensure_ascii=False)
            temporary_path = file.name

        os.replace(temporary_path, DATA_FILE)

    finally:
        if temporary_path and os.path.exists(temporary_path):
            os.unlink(temporary_path)


def validate_project(data):
    if not isinstance(data, dict):
        return None, "Project data must be an object."

    title = data.get("title")
    if not isinstance(title, str) or not title.strip():
        return None, "Project title is required."

    slug = data.get("slug")
    if not isinstance(slug, str) or not slug.strip():
        return None, "Project slug is required."

    slug = slug.strip().lower()

    if not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", slug):
        return None, "Slug must contain lowercase letters, numbers and hyphens."

    category = data.get("category", "Regression")
    if category not in ALLOWED_CATEGORIES:
        return None, "Invalid project category."

    status = data.get("status", "Draft")
    if status not in {"Draft", "Published"}:
        return None, "Status must be Draft or Published."

    list_fields = ["algorithms", "objective", "workflow", "evaluation"]

    for field in list_fields:
        if field in data and not isinstance(data[field], list):
            return None, f"{field} must be a list."

    project = {
        **data,
        "slug": slug,
        "title": title.strip(),
        "category": category,
        "description": str(data.get("description", "")).strip(),
        "dataset": str(data.get("dataset", "")).strip(),
        "problem": str(data.get("problem", "")).strip(),
        "status": status,
        "algorithms": data.get("algorithms", []),
        "objective": data.get("objective", []),
        "workflow": data.get("workflow", []),
        "evaluation": data.get("evaluation", []),
    }

    return project, None


@projects_api.route("/api/projects", methods=["GET"])
def public_projects():
    try:
        projects = read_projects()
        published = [
            project for project in projects
            if project.get("status") == "Published"
        ]

        return jsonify({
            "success": True,
            "projects": published,
        }), 200

    except RuntimeError as error:
        return jsonify({
            "success": False,
            "message": str(error),
        }), 500


@projects_api.route("/api/admin/projects", methods=["GET"])
@admin_required
def admin_get_projects():
    try:
        return jsonify({
            "success": True,
            "projects": read_projects(),
        }), 200

    except RuntimeError as error:
        return jsonify({
            "success": False,
            "message": str(error),
        }), 500


@projects_api.route("/api/admin/projects", methods=["POST"])
@admin_required
def create_project():
    data = request.get_json(silent=True)

    project, error = validate_project(data)
    if error:
        return jsonify({"success": False, "message": error}), 400

    try:
        projects = read_projects()

        if any(item.get("slug") == project["slug"] for item in projects):
            return jsonify({
                "success": False,
                "message": "A project with this slug already exists.",
            }), 409

        projects.append(project)
        write_projects(projects)

        return jsonify({
            "success": True,
            "message": "Project created successfully.",
            "project": project,
        }), 201

    except RuntimeError as error:
        return jsonify({"success": False, "message": str(error)}), 500


@projects_api.route("/api/admin/projects/<slug>", methods=["PUT"])
@admin_required
def update_project(slug):
    data = request.get_json(silent=True)

    project, error = validate_project(data)
    if error:
        return jsonify({"success": False, "message": error}), 400

    if project["slug"] != slug:
        return jsonify({
            "success": False,
            "message": "The project slug in the URL must match the submitted slug.",
        }), 400

    try:
        projects = read_projects()

        index = next(
            (i for i, item in enumerate(projects) if item.get("slug") == slug),
            None,
        )

        if index is None:
            return jsonify({
                "success": False,
                "message": "Project not found.",
            }), 404

        projects[index] = project
        write_projects(projects)

        return jsonify({
            "success": True,
            "message": "Project updated successfully.",
            "project": project,
        }), 200

    except RuntimeError as error:
        return jsonify({"success": False, "message": str(error)}), 500


@projects_api.route("/api/admin/projects/<slug>", methods=["DELETE"])
@admin_required
def delete_project(slug):
    try:
        projects = read_projects()

        remaining = [
            project for project in projects
            if project.get("slug") != slug
        ]

        if len(remaining) == len(projects):
            return jsonify({
                "success": False,
                "message": "Project not found.",
            }), 404

        write_projects(remaining)

        return jsonify({
            "success": True,
            "message": "Project deleted successfully.",
        }), 200

    except RuntimeError as error:
        return jsonify({"success": False, "message": str(error)}), 500
        
