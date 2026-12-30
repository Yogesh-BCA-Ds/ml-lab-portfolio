# ML Lab: Neon PostgreSQL + Object Storage integration

This patch keeps the existing React API contract and adds server-side Neon integrations.

## What changed

- `backend/database.py`: creates `ml_projects` and `ml_app_migrations`; imports `backend/data/projects.json` into PostgreSQL exactly once when `DATABASE_URL` is configured.
- `backend/object_storage.py`: S3-compatible Neon Object Storage client using the Neon-provided `AWS_*` variables and path-style addressing.
- `backend/projects.py`: persists project CRUD in PostgreSQL when configured; stores uploaded notebooks, converted HTML and visualizations in Neon Object Storage. Draft assets go to `ml-lab-drafts`; published assets go to `ml-lab-public`. Publishing/unpublishing moves tracked objects between buckets.
- `backend/app.py`: initializes the database schema on startup when `DATABASE_URL` is set.
- `backend/.env.example`: names of the required settings; it contains placeholders only.

## Required Neon settings

Copy the PostgreSQL connection string from the ML Lab Neon project and the S3 parameters from **Connect → Storage**. Use a storage credential with both `storage:read` and `storage:write` scopes. Keep all values on the Flask server; never put them in React/Vite variables or commit them to Git.

Required environment variables:

- `DATABASE_URL`
- `SECRET_KEY`
- `ADMIN_USERNAME`
- `ADMIN_PASSWORD_HASH`
- `AWS_ACCESS_KEY_ID`
- `AWS_SECRET_ACCESS_KEY`
- `AWS_ENDPOINT_URL_S3`
- `AWS_REGION` (Singapore is `ap-southeast-1`)

Bucket names default to `ml-lab-drafts` and `ml-lab-public`. Optional overrides are `NEON_PRIVATE_BUCKET` and `NEON_PUBLIC_BUCKET`.

## Local installation

From the project root, activate the same Python environment used to run Flask, then:

```bash
python -m pip install -r backend/requirements.txt
```

Create `backend/.env` from `backend/.env.example`, then replace the placeholders with your own values. Do not send the `.env` file or its secrets in chat.

Start Flask from the backend directory as before:

```bash
cd backend
python app.py
```

On first startup with `DATABASE_URL`, the backend creates its tables and imports the current `backend/data/projects.json` records once. The JSON file is retained as a backup; it is not deleted.

## Important behaviour

- The private bucket is never exposed through a permanent public URL. Admin project responses receive short-lived presigned URLs for private draft assets.
- Public project responses use direct object URLs from the `public_read` bucket.
- The frontend continues to use the same API routes and fields (`notebook.htmlUrl`, `notebook.ipynbUrl`, `visualizations[].url`).
- Local upload fallback remains available when Object Storage credentials are not configured. Configure Neon storage before production deployment; local disk is not persistent on many hosting platforms.
- The database connection is required for PostgreSQL persistence. Without `DATABASE_URL`, project metadata remains on the existing JSON fallback for local development.
