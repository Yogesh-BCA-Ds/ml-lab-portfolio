"""PostgreSQL persistence for ML Lab projects, with one-time JSON migration."""
import json
import os
from contextlib import contextmanager
from pathlib import Path

from psycopg2.extras import Json, RealDictCursor

BACKEND_DIR = Path(__file__).resolve().parent
DATA_FILE = BACKEND_DIR / "data" / "projects.json"


def database_enabled():
    return bool(os.getenv("DATABASE_URL"))


def connect():
    import psycopg2
    return psycopg2.connect(
        os.environ["DATABASE_URL"],
        sslmode=os.getenv("DB_SSLMODE", "require"),
        connect_timeout=10,
    )


@contextmanager
def db_connection():
    conn = connect()
    try:
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


def init_db():
    """Create the table and import the existing JSON data exactly once."""
    with db_connection() as conn:
        with conn.cursor() as cur:
            cur.execute("""
                CREATE TABLE IF NOT EXISTS ml_projects (
                    slug TEXT PRIMARY KEY,
                    status TEXT NOT NULL DEFAULT 'Draft',
                    project_data JSONB NOT NULL,
                    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
                    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
                )
            """)
            cur.execute("""
                CREATE TABLE IF NOT EXISTS ml_app_migrations (
                    migration_key TEXT PRIMARY KEY,
                    applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
                )
            """)
            cur.execute(
                "SELECT 1 FROM ml_app_migrations WHERE migration_key = %s",
                ("import_projects_json_v1",),
            )
            already_imported = cur.fetchone() is not None
            if not already_imported:
                projects = []
                if DATA_FILE.exists():
                    with DATA_FILE.open("r", encoding="utf-8") as source:
                        loaded = json.load(source)
                    if isinstance(loaded, list):
                        projects = loaded
                for project in projects:
                    if isinstance(project, dict) and project.get("slug"):
                        cur.execute("""
                            INSERT INTO ml_projects (slug, status, project_data)
                            VALUES (%s, %s, %s)
                            ON CONFLICT (slug) DO NOTHING
                        """, (
                            project["slug"],
                            project.get("status", "Draft"),
                            Json(project),
                        ))
                cur.execute(
                    "INSERT INTO ml_app_migrations (migration_key) VALUES (%s)",
                    ("import_projects_json_v1",),
                )


def get_projects():
    with db_connection() as conn:
        with conn.cursor(cursor_factory=RealDictCursor) as cur:
            cur.execute("SELECT project_data FROM ml_projects ORDER BY created_at, slug")
            return [row["project_data"] for row in cur.fetchall()]


def save_project(project):
    with db_connection() as conn:
        with conn.cursor() as cur:
            cur.execute("""
                INSERT INTO ml_projects (slug, status, project_data, updated_at)
                VALUES (%s, %s, %s, NOW())
                ON CONFLICT (slug) DO UPDATE SET
                    status = EXCLUDED.status,
                    project_data = EXCLUDED.project_data,
                    updated_at = NOW()
            """, (project["slug"], project.get("status", "Draft"), Json(project)))


def remove_project(slug):
    with db_connection() as conn:
        with conn.cursor() as cur:
            cur.execute("DELETE FROM ml_projects WHERE slug = %s", (slug,))
            return cur.rowcount > 0
