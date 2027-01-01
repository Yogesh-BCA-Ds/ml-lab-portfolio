ML Lab Portfolio — Results and Model Comparison Update

Files to replace in your existing project:
- src/pages/AdminDashboard.jsx
- src/pages/ProjectDetail.jsx
- backend/projects.py
- src/App.css

What changed:
- Removed duplicated experiment-results form fields.
- Metric choices now follow the selected project category.
- Model scores use a generic `score` field rather than the regression-only `testR2` field.
- Best model is calculated automatically using metric direction.
- Added client-side and backend validation for score values, duplicates, dataset counts, and category/metric compatibility.
- Public results display handles generic metrics and remains compatible with existing legacy R² results.

Database:
- No database schema change or migration is required.
- Results continue to be stored inside the existing `ml_projects.project_data` JSONB field.
- Existing project records are not rewritten by this patch. Existing results remain readable; saving an edited legacy result converts it to the new generic format.

Important:
- Keep your existing .env files; they are not included here.
- The notebook conversion implementation and bundled nbconvert templates are not changed.
- Model score entry format: Model name | numeric score (one model per line).
- Classification metrics should be entered as decimals from 0 to 1 (for example, 0.92).
- All models in one comparison must use the same metric and comparable evaluation data/split.

Verification performed:
- Python syntax compilation passed for backend/projects.py and backend/database.py.
- JSX parser checks passed for AdminDashboard.jsx and ProjectDetail.jsx.
- Frontend comparison helper checks passed for R², RMSE, Accuracy, Silhouette Score, duplicate names, and invalid values.
- Backend result validation checks passed for higher-is-better and lower-is-better metrics, category compatibility, and all three existing project records.
- A full Vite build could not be run because `npm ci` timed out in this environment before dependencies were installed.
