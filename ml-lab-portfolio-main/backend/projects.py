import json
import math
import mimetypes
import os
import re
import tempfile
import uuid
from pathlib import Path

import nbformat
from nbconvert import HTMLExporter
from flask import Blueprint, jsonify, request
from werkzeug.utils import secure_filename

from auth import admin_required
import database
import object_storage

projects_api = Blueprint("projects_api", __name__)
BACKEND_DIR = Path(__file__).resolve().parent
NOTEBOOK_TEMPLATE_DIR = (
    BACKEND_DIR / "jupyter_data" / "nbconvert" / "templates"
)
DATA_FILE = BACKEND_DIR / "data" / "projects.json"
UPLOAD_DIR = BACKEND_DIR / "uploads"
MAX_NOTEBOOK_BYTES = 20 * 1024 * 1024
MAX_IMAGE_BYTES = 10 * 1024 * 1024
ALLOWED_IMAGE_EXTENSIONS = {".png", ".jpg", ".jpeg", ".webp"}
ALLOWED_CATEGORIES = {"Regression", "Classification", "Clustering"}


def read_projects():
    if database.database_enabled():
        return database.get_projects()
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
        with tempfile.NamedTemporaryFile(mode="w", encoding="utf-8", dir=str(DATA_FILE.parent), delete=False) as file:
            json.dump(projects, file, indent=2, ensure_ascii=False)
            temporary_path = file.name
        os.replace(temporary_path, str(DATA_FILE))
    finally:
        if temporary_path and os.path.exists(temporary_path):
            os.unlink(temporary_path)


def save_project(project):
    if database.database_enabled():
        database.save_project(project)
        return
    projects = read_projects()
    for index, existing in enumerate(projects):
        if existing.get("slug") == project["slug"]:
            projects[index] = project
            write_projects(projects)
            return
    projects.append(project)
    write_projects(projects)


HIGHER_IS_BETTER = {
    "Test R²", "Accuracy", "Precision", "Recall", "F1-score", "ROC-AUC", "Silhouette Score",
}
LOWER_IS_BETTER = {
    "RMSE", "MAE", "MSE", "Davies–Bouldin Index", "Inertia",
}
UNIT_INTERVAL_METRICS = {"Accuracy", "Precision", "Recall", "F1-score", "ROC-AUC"}


def _is_finite_number(value):
    if isinstance(value, bool) or not isinstance(value, (int, float)):
        return False
    try:
        return math.isfinite(float(value))
    except (OverflowError, ValueError):
        return False


def validate_results(results):
    """Validate the current generic comparison schema; leave legacy records readable."""
    if results is None:
        return None, None
    if not isinstance(results, dict):
        return None, "Results must be an object or null."
    if results.get("schemaVersion") is None:
        # Existing published projects use the original R² structure.
        return results, None
    if results.get("schemaVersion") != 2:
        return None, "Unsupported results schema version."

    metric = results.get("primaryMetric")
    if not isinstance(metric, str) or metric not in HIGHER_IS_BETTER | LOWER_IS_BETTER:
        return None, "Unsupported primary evaluation metric."
    direction = "lower" if metric in LOWER_IS_BETTER else "higher"
    models = results.get("models")
    if not isinstance(models, list) or len(models) < 2:
        return None, "At least two model scores are required for comparison."

    clean_models = []
    seen_names = set()
    for index, model in enumerate(models, start=1):
        if not isinstance(model, dict):
            return None, "Model score {} must be an object.".format(index)
        name = model.get("name")
        score = model.get("score")
        if not isinstance(name, str) or not name.strip():
            return None, "Model score {} needs a name.".format(index)
        if not _is_finite_number(score):
            return None, "Model '{}' needs a finite numeric score.".format(name)
        normalized_name = name.strip().casefold()
        if normalized_name in seen_names:
            return None, "Duplicate model name: {}.".format(name.strip())
        if metric in UNIT_INTERVAL_METRICS and not 0 <= score <= 1:
            return None, "{} scores must be between 0 and 1.".format(metric)
        if metric == "Silhouette Score" and not -1 <= score <= 1:
            return None, "Silhouette Score must be between -1 and 1."
        if metric in LOWER_IS_BETTER and score < 0:
            return None, "{} cannot be negative.".format(metric)
        seen_names.add(normalized_name)
        clean_models.append({"name": name.strip(), "score": float(score)})

    best = min(clean_models, key=lambda item: item["score"]) if direction == "lower" else max(clean_models, key=lambda item: item["score"])
    train_score = results.get("trainScore")
    if train_score is not None:
        if not _is_finite_number(train_score):
            return None, "Training score must be a finite number or null."
        if metric in UNIT_INTERVAL_METRICS and not 0 <= train_score <= 1:
            return None, "Training {} must be between 0 and 1.".format(metric)
        if metric == "Silhouette Score" and not -1 <= train_score <= 1:
            return None, "Training Silhouette Score must be between -1 and 1."
        if metric in LOWER_IS_BETTER and train_score < 0:
            return None, "Training {} cannot be negative.".format(metric)

    clean = {
        "schemaVersion": 2,
        "primaryMetric": metric,
        "metricDirection": direction,
        "bestModel": best["name"],
        "bestScore": best["score"],
        "trainScore": float(train_score) if train_score is not None else None,
        "models": clean_models,
        "summary": str(results.get("summary", "")).strip(),
    }
    for field in ("datasetRows", "datasetColumns", "missingValues"):
        value = results.get(field)
        if value is None:
            clean[field] = None
        elif isinstance(value, bool) or not isinstance(value, int) or value < 0:
            return None, "{} must be a non-negative whole number or null.".format(field)
        else:
            clean[field] = value
    return clean, None


def validate_project(data):
    if not isinstance(data, dict):
        return None, "Project data must be an object."
    validated_results, results_error = validate_results(data.get("results"))
    if results_error:
        return None, results_error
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
    if validated_results and validated_results.get("schemaVersion") == 2:
        category_metrics = {
            "Regression": {"Test R²", "RMSE", "MAE", "MSE"},
            "Classification": {"Accuracy", "Precision", "Recall", "F1-score", "ROC-AUC"},
            "Clustering": {"Silhouette Score", "Davies–Bouldin Index", "Inertia"},
        }
        if validated_results["primaryMetric"] not in category_metrics[category]:
            return None, "The selected evaluation metric does not match the project category."
    status = data.get("status", "Draft")
    if status not in {"Draft", "Published"}:
        return None, "Status must be Draft or Published."
    for field in ("algorithms", "objective", "workflow", "evaluation"):
        if field in data and not isinstance(data[field], list):
            return None, "{} must be a list.".format(field)
    return {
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
        "results": validated_results,
    }, None


def _response_projects(projects):
    return [object_storage.expose_project_urls(item) if object_storage.storage_enabled() else item for item in projects]


@projects_api.route("/api/projects", methods=["GET"])
def public_projects():
    try:
        projects = [p for p in read_projects() if p.get("status") == "Published"]
        return jsonify({"success": True, "projects": _response_projects(projects)}), 200
    except Exception as error:
        return jsonify({"success": False, "message": "Could not load projects: {}".format(str(error))}), 500


@projects_api.route("/api/admin/projects", methods=["GET"])
@admin_required
def admin_get_projects():
    try:
        return jsonify({"success": True, "projects": _response_projects(read_projects())}), 200
    except Exception as error:
        return jsonify({"success": False, "message": "Could not load projects: {}".format(str(error))}), 500


@projects_api.route("/api/admin/projects", methods=["POST"])
@admin_required
def create_project():
    project, error = validate_project(request.get_json(silent=True))
    if error:
        return jsonify({"success": False, "message": error}), 400
    try:
        if any(item.get("slug") == project["slug"] for item in read_projects()):
            return jsonify({"success": False, "message": "A project with this slug already exists."}), 409
        save_project(project)
        return jsonify({"success": True, "message": "Project created successfully.", "project": project}), 201
    except Exception as error:
        return jsonify({"success": False, "message": "Could not create project: {}".format(str(error))}), 500


@projects_api.route("/api/admin/projects/<slug>", methods=["PUT"])
@admin_required
def update_project(slug):
    project, error = validate_project(request.get_json(silent=True))
    if error:
        return jsonify({"success": False, "message": error}), 400
    if project["slug"] != slug:
        return jsonify({"success": False, "message": "The project slug in the URL must match the submitted slug."}), 400
    try:
        projects = read_projects()
        existing = next((item for item in projects if item.get("slug") == slug), None)
        if existing is None:
            return jsonify({"success": False, "message": "Project not found."}), 404
        # Preserve server-managed object keys when the frontend edits ordinary project fields.
        if existing.get("notebook"):
            incoming_notebook = project.get("notebook") or {}
            project["notebook"] = {**existing["notebook"], **incoming_notebook}
        if existing.get("visualizations"):
            incoming_images = project.get("visualizations")
            if not incoming_images:
                project["visualizations"] = existing["visualizations"]
            else:
                existing_by_key = {x.get("key"): x for x in existing["visualizations"] if x.get("key")}
                project["visualizations"] = [
                    {**existing_by_key.get(x.get("key"), {}), **x} if x.get("key") else x
                    for x in incoming_images
                ]
        if object_storage.storage_enabled() and existing.get("status") != project.get("status"):
            object_storage.sync_project_visibility(project, project.get("status") == "Published")
        save_project(project)
        return jsonify({"success": True, "message": "Project updated successfully.", "project": object_storage.expose_project_urls(project) if object_storage.storage_enabled() else project}), 200
    except Exception as error:
        return jsonify({"success": False, "message": "Could not update project: {}".format(str(error))}), 500


@projects_api.route("/api/admin/projects/<slug>", methods=["DELETE"])
@admin_required
def delete_project(slug):
    try:
        projects = read_projects()
        project = next((item for item in projects if item.get("slug") == slug), None)
        if project is None:
            return jsonify({"success": False, "message": "Project not found."}), 404
        if object_storage.storage_enabled():
            object_storage.delete_project_assets(project)
        if database.database_enabled():
            database.remove_project(slug)
        else:
            write_projects([item for item in projects if item.get("slug") != slug])
        return jsonify({"success": True, "message": "Project deleted successfully."}), 200
    except Exception as error:
        return jsonify({"success": False, "message": "Could not delete project: {}".format(str(error))}), 500


@projects_api.route("/api/admin/projects/<slug>/uploads", methods=["POST"])
@admin_required
def upload_project_files(slug):
    """Validate notebooks, convert to HTML, and store assets in Neon Object Storage."""
    uploaded_keys = []
    try:
        projects = read_projects()
        project = next((item for item in projects if item.get("slug") == slug), None)
        if project is None:
            return jsonify({"success": False, "message": "Project not found."}), 404
        notebook_file = request.files.get("notebook")
        image_files = request.files.getlist("visualizations")
        try:
            captions = json.loads(request.form.get("visualization_captions", "[]"))
            if not isinstance(captions, list):
                captions = []
        except (TypeError, ValueError):
            captions = []
        if not notebook_file and not image_files:
            return jsonify({"success": False, "message": "Choose a notebook or at least one image."}), 400

        use_object_storage = object_storage.storage_enabled()
        bucket = object_storage.PUBLIC_BUCKET if project.get("status") == "Published" else object_storage.PRIVATE_BUCKET
        if notebook_file and notebook_file.filename:
            original_name = secure_filename(notebook_file.filename)
            if Path(original_name).suffix.lower() != ".ipynb":
                return jsonify({"success": False, "message": "Notebook must be a .ipynb file."}), 400
            raw = notebook_file.read(MAX_NOTEBOOK_BYTES + 1)
            if len(raw) > MAX_NOTEBOOK_BYTES:
                return jsonify({"success": False, "message": "Notebook exceeds the 20 MB limit."}), 413

            try:
                node = nbformat.reads(raw.decode("utf-8"), as_version=4)
                nbformat.validate(node)

                # Verify that the bundled nbconvert templates exist.
                if not (NOTEBOOK_TEMPLATE_DIR / "basic" / "index.html.j2").is_file():
                    raise RuntimeError(f"Bundled nbconvert basic template is missing: {NOTEBOOK_TEMPLATE_DIR}")

                # Convert notebook to HTML using the bundled templates.
                exporter = HTMLExporter(
                    template_name="basic",
                    extra_template_basedirs=[str(NOTEBOOK_TEMPLATE_DIR)],
                    extra_template_paths=[str(NOTEBOOK_TEMPLATE_DIR)],)

                html_body, _resources = exporter.from_notebook_node(node)
                html_bytes = html_body.encode("utf-8")

            except Exception as error:
                return jsonify({
                        "success": False,
                        "message": "Notebook validation/conversion failed: " + str(error)}), 400

            token = uuid.uuid4().hex
            stem = Path(original_name).stem[:80] or "notebook"
            base = "{}/notebooks/{}-{}".format(slug, token, stem)
            ipynb_key = base + ".ipynb"
            html_key = base + ".html"
            if use_object_storage:
                object_storage.upload_bytes(bucket, ipynb_key, raw, "application/x-ipynb+json")
                uploaded_keys.append((bucket, ipynb_key))
                object_storage.upload_bytes(bucket, html_key, html_bytes, "text/html; charset=utf-8")
                uploaded_keys.append((bucket, html_key))
                notebook_locations = {
                    "bucket": bucket,
                    "htmlUrlKey": html_key,
                    "downloadUrlKey": html_key,
                    "ipynbUrlKey": ipynb_key,
                }
            else:
                local_folder = UPLOAD_DIR / "notebooks" / slug
                local_folder.mkdir(parents=True, exist_ok=True)
                with (local_folder / Path(ipynb_key).name).open("wb") as output:
                    output.write(raw)
                with (local_folder / Path(html_key).name).open("wb") as output:
                    output.write(html_bytes)
                base_url = "/api/uploads/notebooks/{}/".format(slug)
                notebook_locations = {
                    "htmlUrl": base_url + Path(html_key).name,
                    "downloadUrl": base_url + Path(html_key).name,
                    "ipynbUrl": base_url + Path(ipynb_key).name,
                }
            project["notebook"] = {
                **(project.get("notebook") or {}),
                "title": project.get("title", "Experiment notebook"),
                "description": project.get("description", ""),
                **notebook_locations,
            }

        uploaded_images = []
        for index, image_file in enumerate(image_files):
            if not image_file or not image_file.filename:
                continue
            safe_name = secure_filename(image_file.filename)
            extension = Path(safe_name).suffix.lower()
            if extension not in ALLOWED_IMAGE_EXTENSIONS:
                raise ValueError("Only PNG, JPG and WEBP images are accepted.")
            content = image_file.read(MAX_IMAGE_BYTES + 1)
            if len(content) > MAX_IMAGE_BYTES:
                raise OverflowError("Each image must be 10 MB or smaller.")
            key = "{}/visualizations/{}{}".format(slug, uuid.uuid4().hex, extension)
            content_type = mimetypes.guess_type(safe_name)[0] or "application/octet-stream"
            if use_object_storage:
                object_storage.upload_bytes(bucket, key, content, content_type)
                uploaded_keys.append((bucket, key))
                image_location = {"key": key, "bucket": bucket}
            else:
                image_folder = UPLOAD_DIR / "visualizations" / slug
                image_folder.mkdir(parents=True, exist_ok=True)
                local_name = Path(key).name
                with (image_folder / local_name).open("wb") as output:
                    output.write(content)
                image_location = {"url": "/api/uploads/visualizations/{}/{}".format(slug, local_name)}
            caption = captions[index] if index < len(captions) and isinstance(captions[index], str) else Path(safe_name).stem.replace("_", " ").replace("-", " ")
            uploaded_images.append({
                **image_location,
                "filename": safe_name,
                "caption": caption.strip() or Path(safe_name).stem,
            })
        project["visualizations"] = (project.get("visualizations") or []) + uploaded_images
        save_project(project)
        response_project = object_storage.expose_project_urls(project) if use_object_storage else project
        return jsonify({"success": True, "message": "Files uploaded successfully.", "project": response_project}), 200
    except OverflowError as error:
        return jsonify({"success": False, "message": str(error)}), 413
    except ValueError as error:
        return jsonify({"success": False, "message": str(error)}), 400
    except Exception as error:
        for bucket, key in uploaded_keys:
            try:
                object_storage.delete_object(bucket, key)
            except Exception:
                pass
        return jsonify({"success": False, "message": "Upload failed: {}".format(str(error))}), 500


@projects_api.route("/api/uploads/<path:filename>", methods=["GET"])
def serve_uploaded_file(filename):
    from flask import send_from_directory
    return send_from_directory(str(UPLOAD_DIR), filename, conditional=True)
