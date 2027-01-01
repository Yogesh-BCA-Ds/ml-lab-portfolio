# ML Lab — Vercel deployment preparation

This patch is designed for the repository layout in `ml-lab-portfolio-temp (4).zip`.
It uses Vercel Services so the Vite frontend and Flask backend deploy together on one
Vercel project and share the same origin. `/api/*` is routed to Flask; other paths
are routed to the Vite frontend.

## Apply the patch

Copy these files into the matching locations in the project:

- `vercel.json` -> project root
- `backend/.python-version` -> backend directory
- `backend/requirements-vercel.txt` -> backend directory

The existing `backend/requirements.txt` is intentionally unchanged so the current
local Python environment is not disturbed. Vercel's backend service installs the
separate deployment dependency list.

## Vercel project settings

- Root Directory: `./` (repository root)
- Framework preset: let `vercel.json` define the frontend/backend services
- Do not set a separate Output Directory or Build Command at the project level.

## Environment variables

Add these in Vercel Project Settings -> Environment Variables for Production and
Preview as appropriate. Use the values from the ML Lab `.env` privately; never commit
or paste secret values into GitHub.

- `SECRET_KEY`
- `ADMIN_USERNAME`
- `ADMIN_PASSWORD_HASH`
- `COOKIE_SECURE` = `true`
- `DATABASE_URL`
- `DB_SSLMODE` = `require`
- `AWS_ACCESS_KEY_ID`
- `AWS_SECRET_ACCESS_KEY`
- `AWS_ENDPOINT_URL_S3`
- `AWS_REGION` = `ap-southeast-1`
- `NEON_PRIVATE_BUCKET` = `ml-lab-drafts`
- `NEON_PUBLIC_BUCKET` = `ml-lab-public`

The backend code reads the bucket variables using the `NEON_PRIVATE_BUCKET` and
`NEON_PUBLIC_BUCKET` names. If the actual bucket names differ, use the exact names
from Neon Object Storage.

## Important deployment checks

1. Confirm `.env` and `backend/.env` are not committed. Keep both ignored by Git.
2. Deploy a Preview first, not Production, if the Vercel UI offers that choice.
3. Check `https://<preview-domain>/api/health` returns JSON with `success: true`.
4. Test public projects, admin login/session, project creation, notebook upload,
   visualization upload, publish/unpublish, and anonymous viewing in a private browser.
5. Confirm newly uploaded files land in the correct Neon buckets: drafts in
   `ml-lab-drafts`, published assets in `ml-lab-public`.

## Notes

- Vercel Services are currently documented by Vercel as Beta and available on all
  plans; verify the UI accepts the services configuration for this project.
- The Python service runs from `backend/`, so the Flask entrypoint is `app:app`.
- This is deployment configuration, not proof of a successful production deployment.
  The final verification must happen in a Vercel Preview deployment.
