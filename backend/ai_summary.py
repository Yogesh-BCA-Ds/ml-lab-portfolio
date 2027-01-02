"""Gemini-powered summaries for published ML Lab projects."""
import os

from flask import Blueprint, jsonify, request

from google import genai

import projects as project_module

ai_summary_api = Blueprint("ai_summary_api", __name__)


def _project_summary_input(project):
    """Keep the model grounded in the project's saved portfolio metadata."""
    results = project.get("results") or {}
    return {
        "title": project.get("title", ""),
        "category": project.get("category", ""),
        "description": project.get("description", ""),
        "problem": project.get("problem", ""),
        "dataset": project.get("dataset", ""),
        "algorithms": project.get("algorithms", []),
        "objectives": project.get("objective", []),
        "workflow": project.get("workflow", []),
        "evaluation_metrics": project.get("evaluation", []),
        "recorded_results": {
            "best_model": results.get("bestModel"),
            "best_score": results.get("bestScore"),
            "primary_metric": results.get("primaryMetric"),
            "models": results.get("models", []),
            "dataset_rows": results.get("datasetRows"),
            "dataset_columns": results.get("datasetColumns"),
        },
    }


@ai_summary_api.route("/api/ai/summary", methods=["POST"])
def generate_project_summary():
    payload = request.get_json(silent=True) or {}
    slug = payload.get("slug")
    if not isinstance(slug, str) or not slug.strip():
        return jsonify({"success": False, "message": "Choose a published project first."}), 400

    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        return jsonify({"success": False, "message": "AI summaries are not configured yet. Please try again later."}), 503

    try:
        published_projects = [
            item for item in project_module.read_projects()
            if item.get("status") == "Published"
        ]
        project = next((item for item in published_projects if item.get("slug") == slug), None)
        if project is None:
            return jsonify({"success": False, "message": "That project is not available in the published projects list."}), 404

        model = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite")
        with genai.Client(api_key=api_key) as client:
            response = client.interactions.create(
                model=model,
                input=(
                    "Write a quick, clear summary of this machine-learning portfolio project for a student portfolio visitor. "
                    "Use only the supplied project data. Do not invent dataset details, results, metrics, or claims. "
                    "If a field is missing, simply omit it. Explain the problem, approach, algorithms and recorded result "
                    "when available. Keep it around 100-140 words, in plain English, with a short heading and 2-3 concise paragraphs. "
                    "Do not mention that you are an AI.\n\n"
                    f"PROJECT DATA:\n{_project_summary_input(project)}"
                ),
                generation_config={"thinking_level":"minimal","max_output_tokens": 1024,},
            )
            summary = (response.output_text or "").strip()
        if not summary:
            raise RuntimeError("The AI provider returned an empty response.")
        return jsonify({
            "success": True,
            "project": {"slug": project["slug"], "title": project["title"]},
            "summary": summary,
        }), 200
    except Exception:
        # Avoid exposing provider responses, credentials, or internal details.
        return jsonify({
            "success": False,
            "message": "The summary could not be generated right now. Please try again in a moment.",
        }), 502
