import json
import os
import re
import tempfile
from pathlib import Path

from flask import Blueprint, jsonify, request, send_from_directory
from werkzeug.utils import secure_filename
import nbformat
from nbconvert import HTMLExporter
import uuid

from auth import admin_required


projects_api = Blueprint("projects_api", __name__)

BACKEND_DIR = Path(__file__).resolve().parent
DATA_FILE = BACKEND_DIR / "data" / "projects.json"
UPLOAD_DIR = BACKEND_DIR / "uploads"
MAX_NOTEBOOK_BYTES = 20 * 1024 * 1024
MAX_IMAGE_BYTES = 10 * 1024 * 1024
ALLOWED_IMAGE_EXTENSIONS = {".png", ".jpg", ".jpeg", ".webp"}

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
        


@projects_api.route("/api/admin/projects/<slug>/uploads", methods=["POST"])
@admin_required
def upload_project_files(slug):
    """Store a notebook and/or project visualizations on local disk."""
    try:
        projects = read_projects()
        project = next((item for item in projects if item.get("slug") == slug), None)
        if project is None:
            return jsonify({"success": False, "message": "Project not found."}), 404

        notebook_file = request.files.get("notebook")
        image_files = request.files.getlist("visualizations")
        captions_raw = request.form.get("visualization_captions", "[]")
        try:
            captions = json.loads(captions_raw)
            if not isinstance(captions, list):
                captions = []
        except (TypeError, ValueError):
            captions = []

        if not notebook_file and not image_files:
            return jsonify({"success": False, "message": "Choose a notebook or at least one image."}), 400

        if notebook_file and notebook_file.filename:
            original_name = secure_filename(notebook_file.filename)
            if Path(original_name).suffix.lower() != ".ipynb":
                return jsonify({"success": False, "message": "Notebook must be a .ipynb file."}), 400
            raw = notebook_file.read(MAX_NOTEBOOK_BYTES + 1)
            if len(raw) > MAX_NOTEBOOK_BYTES:
                return jsonify({"success": False, "message": "Notebook exceeds the 20 MB limit."}), 413
            try:
                notebook_node = nbformat.reads(raw.decode("utf-8"), as_version=4)
                nbformat.validate(notebook_node)
                exporter = HTMLExporter()
                html_body, _resources = exporter.from_notebook_node(notebook_node)
            except Exception as error:
                return jsonify({"success": False, "message": "Notebook validation/conversion failed: " + str(error)}), 400

            folder = UPLOAD_DIR / "notebooks" / slug
            folder.mkdir(parents=True, exist_ok=True)
            token = uuid.uuid4().hex
            stem = Path(original_name).stem[:80] or "notebook"
            ipynb_name = token + "-" + stem + ".ipynb"
            html_name = token + "-" + stem + ".html"
            with (folder / ipynb_name).open("wb") as output:
                output.write(raw)
            with (folder / html_name).open("w", encoding="utf-8") as output:
                output.write(html_body)
            project["notebook"] = {
                **(project.get("notebook") or {}),
                "title": project.get("title", "Experiment notebook"),
                "description": project.get("description", ""),
                "htmlUrl": "/api/uploads/notebooks/{}/{}".format(slug, html_name),
                "downloadUrl": "/api/uploads/notebooks/{}/{}".format(slug, html_name),
                "ipynbUrl": "/api/uploads/notebooks/{}/{}".format(slug, ipynb_name),
            }

        uploaded_images = []
        image_folder = UPLOAD_DIR / "visualizations" / slug
        if image_files:
            image_folder.mkdir(parents=True, exist_ok=True)
        for index, image_file in enumerate(image_files):
            if not image_file or not image_file.filename:
                continue
            safe_name = secure_filename(image_file.filename)
            extension = Path(safe_name).suffix.lower()
            if extension not in ALLOWED_IMAGE_EXTENSIONS:
                return jsonify({"success": False, "message": "Only PNG, JPG and WEBP images are accepted."}), 400
            content = image_file.read(MAX_IMAGE_BYTES + 1)
            if len(content) > MAX_IMAGE_BYTES:
                return jsonify({"success": False, "message": "Each image must be 10 MB or smaller."}), 413
            stored_name = uuid.uuid4().hex + extension
            with (image_folder / stored_name).open("wb") as output:
                output.write(content)
            caption = captions[index] if index < len(captions) and isinstance(captions[index], str) else Path(safe_name).stem.replace("_", " ").replace("-", " ")
            uploaded_images.append({
                "url": "/api/uploads/visualizations/{}/{}".format(slug, stored_name),
                "filename": safe_name,
                "caption": caption.strip() or Path(safe_name).stem,
            })

        project["visualizations"] = (project.get("visualizations") or []) + uploaded_images
        write_projects(projects)
        return jsonify({"success": True, "message": "Files uploaded successfully.", "project": project}), 200

    except RuntimeError as error:
        return jsonify({"success": False, "message": str(error)}), 500
    except OSError:
        return jsonify({"success": False, "message": "Could not save uploaded files."}), 500


@projects_api.route("/api/uploads/<path:filename>", methods=["GET"])
def serve_uploaded_file(filename):
    # send_from_directory applies safe path handling; only the upload directory is exposed.
    return send_from_directory(str(UPLOAD_DIR), filename, conditional=True)
