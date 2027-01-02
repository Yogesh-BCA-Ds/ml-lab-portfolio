<div align="center">

# ML Lab — Machine Learning Portfolio

**A portfolio platform for exploring machine-learning experiments, documenting their workflow and sharing results.**

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Visit%20ML%20Lab-0A7F67?style=for-the-badge&logo=vercel&logoColor=white)](https://ml-lab-portfolio-xi.vercel.app/)

[![React](https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-Frontend-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![Flask](https://img.shields.io/badge/Flask-API-000000?logo=flask&logoColor=white)](https://flask.palletsprojects.com/)
[![PostgreSQL](https://img.shields.io/badge/Neon-PostgreSQL-00E599?logo=postgresql&logoColor=111111)](https://neon.tech/)
[![Gemini](https://img.shields.io/badge/Google%20Gemini-AI%20summaries-8E75B2?logo=googlegemini&logoColor=white)](https://ai.google.dev/)
[![Vercel](https://img.shields.io/badge/Deployed%20on-Vercel-000000?logo=vercel&logoColor=white)](https://vercel.com/)

</div>

---

## Contents

- [About](#about)
- [Features](#features)
- [Technology stack](#technology-stack)
- [Architecture](#architecture)
- [Project structure](#project-structure)
- [Getting started](#getting-started)
- [Internship acknowledgement](#internship-acknowledgement)
- [Future improvements](#future-improvements)
- [Copyright](#copyright)

## About

ML Lab is an AI-powered machine-learning portfolio platform developed as a home for practical experiments and the process behind them. It brings projects together in one place, organizes them by learning category, and presents their problem statements, datasets, algorithms, workflows, evaluation details, visualizations and available notebooks through a polished web interface.

Machine-learning work is more useful when other people can understand and reproduce the reasoning behind it—not just see a model name or score. ML Lab provides a structured way to explain what each experiment set out to do, how it was approached and what results were recorded. Public project pages are served from the backend only after a project is published.

## Features

- **Machine-learning project portfolio** with project listings and detailed project pages.
- **Regression, Classification and Clustering** categories, with category filters on the projects page.
- **Structured project documentation** for the problem, dataset, algorithms, objectives, workflow, evaluation and recorded results.
- **Result presentation** with model-comparison charts and dataset facts when result data is present.
- **Notebook upload and HTML conversion**: administrators can upload `.ipynb` files, which the Flask backend validates and converts to HTML for browser viewing. The original notebook is also available for download.
- **Visualization uploads** for PNG, JPG/JPEG and WEBP images, displayed with their project.
- **Public project and notebook viewing** for published projects; unpublished drafts are restricted to the admin project interface.
- **Admin authentication and project management** for creating, editing, publishing, unpublishing and deleting projects, and uploading notebook and image assets.
- **Gemini-powered project summaries**, generated on request from a selected published project's saved metadata. Summaries are not stored.
- **Persistent project data** in Neon PostgreSQL when configured, with a JSON-file fallback for local development.
- **Cloud file storage** through Neon Object Storage's S3-compatible API. Development can use local disk when object storage is not configured.
- **Responsive interface and theme toggle**, with dark/light appearance and a reduced-effects mode for devices or connections that indicate performance constraints.

## Technology stack

| Area | Technologies |
| --- | --- |
| **Frontend** | [React 19](https://react.dev/), [JavaScript](https://developer.mozilla.org/en-US/docs/Web/JavaScript), [Vite](https://vite.dev/), [React Router](https://reactrouter.com/) |
| **Backend** | [Python 3.12](https://www.python.org/), [Flask](https://flask.palletsprojects.com/) |
| **Database** | [Neon](https://neon.tech/) serverless [PostgreSQL](https://www.postgresql.org/) |
| **Object storage** | [Neon Object Storage](https://neon.tech/docs/guides/neon-storage), accessed through its S3-compatible API with [boto3](https://boto3.amazonaws.com/v1/documentation/api/latest/index.html) |
| **AI integration** | [Google Gemini API](https://ai.google.dev/) via Google's `google-genai` Python SDK |
| **Notebook processing** | [nbformat](https://nbformat.readthedocs.io/) and [nbconvert](https://nbconvert.readthedocs.io/) |
| **Deployment and tools** | [Vercel](https://vercel.com/), npm, ESLint |

> **Storage note:** The current implementation integrates Neon Object Storage; it does not use Cloudflare R2. Object-storage credentials and the Gemini API key are consumed by the Flask backend and must not be exposed in frontend environment variables.

## Architecture

The React single-page application calls the Flask API using same-origin `/api` routes. In local development, Vite proxies those requests to Flask on `127.0.0.1:5000`. The Vercel configuration deploys the frontend and backend as separate services and routes API requests to Flask.

```mermaid
flowchart LR
    Visitor["Portfolio visitor or administrator"]
    Browser["React + Vite frontend"]
    API["Flask API"]
    DB[("Neon PostgreSQL<br/>project records")]
    Store[("Neon Object Storage<br/>notebooks and images")]
    Gemini["Gemini API"]

    Visitor --> Browser
    Browser <-->|"Same-origin /api requests"| API
    API <-->|"Project metadata and status"| DB
    API <-->|"Upload and serve project files"| Store
    API -->|"Published project metadata<br/>summary request"| Gemini
    Gemini -->|"Generated summary"| API
```

Project records are stored in PostgreSQL when `DATABASE_URL` is set; on first database startup, the backend creates its tables and imports `backend/data/projects.json` once. Without a database URL, local development uses that JSON file for project data. Uploaded notebooks and visualizations go to separate draft and public object-storage buckets when Neon Object Storage is configured; otherwise the backend uses local upload storage. The admin login uses Flask's signed session cookie, with the signing key and administrator credentials configured on the server.

## Project structure

```text
.
├── backend/
│   ├── .env.example                  # Backend environment variable template
│   ├── .python-version               # Python runtime version (3.12)
│   ├── ai_summary.py                 # Gemini summary API endpoint
│   ├── app.py                        # Flask app setup and API registration
│   ├── auth.py                       # Admin login, logout and session checks
│   ├── create_admin_hash.py          # Interactive administrator password-hash helper
│   ├── database.py                   # PostgreSQL schema and project persistence
│   ├── object_storage.py             # Neon S3-compatible object storage adapter
│   ├── projects.py                   # Project API, uploads and notebook conversion
│   ├── requirements.txt              # Local Python dependencies
│   ├── requirements-vercel.txt       # Vercel backend dependencies
│   ├── test_projects_api.py           # API exercise script
│   ├── data/
│   │   └── projects.json             # Local/fallback project records and import source
│   └── jupyter_data/nbconvert/
│       └── templates/                # Bundled nbconvert base, basic and classic templates
│           ├── base/                 # Shared nbconvert template fragments
│           ├── basic/                # Basic HTML output templates
│           └── classic/              # Classic HTML output templates and stylesheet
├── public/
│   ├── notebooks/
│   │   └── linear_regression.html    # Static notebook HTML asset
│   └── vite.svg
├── src/
│   ├── api/projects.js               # Frontend calls to the Flask API
│   ├── assets/react.svg
│   ├── components/
│   │   ├── Footer.jsx
│   │   ├── Navbar.jsx
│   │   └── ProtectedAdminRoute.jsx
│   ├── context/AdminAuthContext.jsx  # Frontend administrator session state
│   ├── data/
│   │   ├── projectStore.js           # Public project API adapter
│   │   └── projects.js               # Frontend project records
│   ├── pages/
│   │   ├── About.jsx
│   │   ├── AdminDashboard.jsx
│   │   ├── AdminLogin.jsx
│   │   ├── AISummary.jsx
│   │   ├── Home.jsx
│   │   ├── HomeAIChat.css
│   │   ├── NotebookViewer.jsx
│   │   ├── ProjectDetail.jsx
│   │   └── Projects.jsx
│   ├── App.jsx                       # Routes, shared layout and theme state
│   ├── App.css
│   ├── index.css
│   └── main.jsx                      # React application entry point
├── AI_SUMMARY_SETUP.md               # Gemini configuration notes
├── .gitignore                        # Ignore rules for secrets and build artifacts
├── IMPLEMENTATION_NOTES.md
├── IMPLEMENTATION_NOTES.txt
├── NEON_INTEGRATION_SETUP.md         # Neon database and storage notes
├── README.md
├── README-APPLY.txt
├── THIRD_PARTY_LICENSE_NBCONVERT.txt
├── VERCEL_DEPLOYMENT_SETUP.md        # Vercel deployment notes
├── ml-best-model-patch.zip
├── ml_summary.zip
├── eslint.config.js
├── index.html
├── package.json                      # Frontend scripts and dependencies
├── package-lock.json
├── vercel.json                       # Frontend/backend services and API rewrites
└── vite.config.js                    # Vite config and local API proxy
```

## Getting started

### Prerequisites

- Node.js and npm
- Python 3.12
- Neon PostgreSQL and Neon Object Storage credentials for cloud persistence and file storage (optional for local development)
- A Gemini API key for AI summaries (optional)

### 1. Clone and install frontend dependencies

```bash
git clone https://github.com/Yogesh-BCA-Ds/ml-lab-portfolio.git
cd ml-lab-portfolio
npm install
```

### 2. Configure the backend

Create a Python environment and install the backend requirements:

```bash
python3.12 -m venv .venv
source .venv/bin/activate
python -m pip install -r backend/requirements.txt
cp backend/.env.example backend/.env
```

Edit `backend/.env`. `SECRET_KEY` is required for Flask to start. Generate administrator credentials and a password hash with:

```bash
cd backend
python create_admin_hash.py
```

Copy the printed `ADMIN_USERNAME` and `ADMIN_PASSWORD_HASH` values into `backend/.env`, then return to the repository root. Set `COOKIE_SECURE=false` for local HTTP development. Keep `backend/.env` private; it is excluded from Git.

To enable Neon PostgreSQL, set `DATABASE_URL` and `DB_SSLMODE=require`. Without `DATABASE_URL`, the backend reads and writes project records in `backend/data/projects.json`. To use Neon Object Storage, provide the `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_ENDPOINT_URL_S3` and `AWS_REGION` values, and set the bucket names if they differ from the defaults. Without those settings, uploaded files use local backend storage.

For AI summaries, set `GEMINI_API_KEY` and, if needed, `GEMINI_MODEL` in `backend/.env`. These are server-side settings; do not prefix them with `VITE_`.

### 3. Run the app locally

Start the Flask API in one terminal:

```bash
cd backend
python app.py
```

In a second terminal from the repository root, start the Vite frontend:

```bash
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`). The Vite development server proxies `/api` requests to Flask at `http://127.0.0.1:5000`.

### Useful frontend scripts

```bash
npm run build   # Create the production frontend build in dist/
npm run preview # Preview the production build locally
npm run lint    # Run ESLint
```

## Internship acknowledgement

**Lenovo Leap – Next Gen Scholar**<br />
**Course:** AI-Driven Full Stack Development

ML Lab was developed as part of the project author's internship learning journey, bringing together machine-learning project documentation and full-stack web application development.

## Future improvements

- Add project search and richer filtering across algorithms, datasets and metrics.
- Support project-specific dataset files and more downloadable experiment artifacts.
- Add pagination and caching as the published portfolio grows.
- Expand automated backend and frontend test coverage, including upload and storage integration scenarios.
- Improve accessibility auditing and add automated responsive visual regression checks.
- Provide configurable summary generation and clearer usage controls for the Gemini API.

## Copyright

Copyright © 2027 ML Lab Project Author.

All rights reserved. The source code, design, documentation and original project materials are the intellectual work of the project author. Reproduction, redistribution or commercial use without prior permission is not permitted, except where applicable law provides otherwise.
