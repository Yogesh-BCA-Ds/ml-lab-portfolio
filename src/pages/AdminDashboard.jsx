import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAdminAuth } from "../context/AdminAuthContext";
import {
  createProject,
  getAdminProjects,
  removeProject,
  updateProject,
  uploadProjectFiles,
} from "../api/projects";

const emptyForm = {
  title: "",
  slug: "",
  category: "Regression",
  description: "",
  dataset: "",
  algorithms: "",
  problem: "",
  objective: "",
  workflow: "",
  evaluation: "",
  notebookGithub: "",
  notebookHtml: "",
  sourceUrl: "",
  resultsBestModel: "",
  resultsPrimaryMetric: "Test R²",
  resultsTrainScore: "",
  resultsDatasetRows: "",
  resultsDatasetColumns: "",
  resultsMissingValues: "",
  resultsModels: "",
  resultsSummary: "",
  status: "Draft",
};

function makeSlug(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function toList(value) {
  return value
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean);
}

function fromList(value) {
  return Array.isArray(value) ? value.join("\n") : "";
}

function projectToForm(project) {
  return {
    title: project.title || "",
    slug: project.slug || "",
    category: project.category || "Regression",
    description: project.description || "",
    dataset: project.dataset || "",
    algorithms: fromList(project.algorithms),
    problem: project.problem || "",
    objective: fromList(project.objective),
    workflow: fromList(project.workflow),
    evaluation: fromList(project.evaluation),
    notebookHtml: project.notebook?.htmlUrl || "",
    notebookGithub: project.notebook?.githubUrl || "",
    sourceUrl: project.sourceUrl || "",
    status: project.status === "Published" ? "Published" : "Draft",
    resultsBestModel: project.results?.bestModel || "",
    resultsPrimaryMetric: project.results?.primaryMetric || "Test R²",
    resultsTrainScore: project.results?.trainScore ?? "",
    resultsDatasetRows: project.results?.datasetRows ?? "",
    resultsDatasetColumns: project.results?.datasetColumns ?? "",
    resultsMissingValues: project.results?.missingTotalBedrooms ?? "",
    resultsModels: (project.results?.models || [])
      .map((model) => `${model.name} | ${model.testR2}`)
      .join("\n"),
    resultsSummary: project.results?.trainTestNote || "",
  };
}

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { logout } = useAdminAuth();
  async function handleLogout() {
      await logout();
      navigate("/admin/login", { replace: true });
      }
  const [projectList, setProjectList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editingSlug, setEditingSlug] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [notebookFile, setNotebookFile] = useState(null);
  const [visualizationFiles, setVisualizationFiles] = useState([]);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const projects = await getAdminProjects();
        if (active) setProjectList(projects);
      } catch (loadError) {
        if (active) setError(loadError.message || "Unable to load projects.");
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => { active = false; };
  }, []);

  const filteredProjects = useMemo(() => {
    return projectList.filter((project) => {
      const matchesSearch =
        project.title.toLowerCase().includes(search.toLowerCase()) ||
        project.description.toLowerCase().includes(search.toLowerCase());

      const matchesCategory =
        categoryFilter === "All" || project.category === categoryFilter;

      const matchesStatus =
        statusFilter === "All" || project.status === statusFilter;

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [projectList, search, categoryFilter, statusFilter]);

  const publishedCount = projectList.filter(
    (project) => project.status === "Published"
  ).length;

  function openNewProject() {
    setEditingSlug(null);
    setForm(emptyForm);
    setError("");
    setMessage("");
    setShowForm(true);
    setNotebookFile(null);
    setVisualizationFiles([]);
  }

  function openEditProject(project) {
    setEditingSlug(project.slug);
    setForm(projectToForm(project));
    setError("");
    setMessage("");
    setShowForm(true);
    setNotebookFile(null);
    setVisualizationFiles([]);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function saveProject(event) {
    event.preventDefault();
    setError("");
    setMessage("");

    if (!form.title.trim()) {
      setError("Project title is required.");
      return;
    }

    const slug = editingSlug || makeSlug(form.slug || form.title);
    if (!slug) {
      setError("Please enter a valid project title or slug.");
      return;
    }

    const duplicate = projectList.some(
      (project) => project.slug === slug && project.slug !== editingSlug
    );
    if (duplicate) {
      setError("This project URL slug is already in use.");
      return;
    }

    const existing = projectList.find((project) => project.slug === editingSlug);
    const updatedProject = {
      ...existing,
      slug,
      title: form.title.trim(),
      category: form.category,
      description: form.description.trim(),
      dataset: form.dataset.trim(),
      algorithms: toList(form.algorithms),
      problem: form.problem.trim(),
      objective: toList(form.objective),
      workflow: toList(form.workflow),
      evaluation: toList(form.evaluation),
      status: form.status,
      notebook: existing?.notebook || (form.notebookGithub.trim() || form.notebookHtml.trim()
        ? {
            title: form.title.trim(),
            description: form.description.trim(),
            githubUrl: form.notebookGithub.trim(),
            htmlUrl: form.notebookHtml.trim(),
          }
        : null),
      sourceUrl: form.sourceUrl.trim(),
      visualizations: existing?.visualizations || [],
            results: form.resultsBestModel.trim()
        ? (() => {
            const models = form.resultsModels
              .split("\n")
              .map((line) => {
                const separator = line.lastIndexOf("|");
                if (separator === -1) return null;

                const name = line.slice(0, separator).trim();
                const score = Number(line.slice(separator + 1).trim());

                if (!name || !Number.isFinite(score)) return null;

                return { name, testR2: score };
              })
              .filter(Boolean);

            const bestModel = models.find(
              (model) => model.name === form.resultsBestModel.trim()
            );

            return {
              bestModel: form.resultsBestModel.trim(),
              bestScore: bestModel?.testR2 ?? 0,
              primaryMetric: form.resultsPrimaryMetric.trim(),
              trainScore: Number(form.resultsTrainScore) || 0,
              datasetRows: Number(form.resultsDatasetRows) || 0,
              datasetColumns: Number(form.resultsDatasetColumns) || 0,
              missingTotalBedrooms: Number(form.resultsMissingValues) || 0,
              models,
              trainTestNote: form.resultsSummary.trim(),
            };
          })()
        : null,
    };

    if (existing?.notebook) {
      updatedProject.notebook = {
        ...existing.notebook,
        title: form.title.trim(),
        description: form.description.trim(),
        githubUrl: form.notebookGithub.trim(),
        htmlUrl: form.notebookHtml.trim() || existing.notebook.htmlUrl || "",
      };
    }

    setSaving(true);
    try {
      if (editingSlug) {
        await updateProject(editingSlug, updatedProject);
      } else {
        await createProject(updatedProject);
        // If a later file upload fails, a retry updates this project instead
        // of attempting to create a duplicate slug.
        setEditingSlug(slug);
      }

      if (notebookFile || visualizationFiles.length > 0) {
        await uploadProjectFiles(slug, notebookFile, visualizationFiles);
      }

      setProjectList(await getAdminProjects());
      setMessage(
        notebookFile || visualizationFiles.length > 0
          ? "Project saved and selected files uploaded successfully."
          : editingSlug ? "Project updated successfully." : "Project created successfully."
      );
      setShowForm(false);
      setEditingSlug(null);
      setForm(emptyForm);
      setNotebookFile(null);
      setVisualizationFiles([]);
    } catch (saveError) {
      setError(saveError.message || "Could not save the project.");
    } finally {
      setSaving(false);
    }
  }

  async function deleteProject(slug) {
    const project = projectList.find((item) => item.slug === slug);
    if (!window.confirm(`Delete "${project?.title}" permanently?`)) return;

    setError("");
    setMessage("");
    try {
      await removeProject(slug);
      setProjectList(await getAdminProjects());
      setMessage("Project deleted successfully.");
    } catch (deleteError) {
      setError(deleteError.message || "Could not delete the project.");
    }
  }

  async function changeStatus(project) {
    const nextStatus = project.status === "Published" ? "Draft" : "Published";
    setError("");
    setMessage("");
    try {
      await updateProject(project.slug, { ...project, status: nextStatus });
      setProjectList(await getAdminProjects());
      setMessage(`Project ${nextStatus === "Published" ? "published" : "unpublished"} successfully.`);
    } catch (statusError) {
      setError(statusError.message || "Could not update project status.");
    }
  }

  return (
    <main className="admin-workspace">
      <aside className="admin-sidebar">
        <Link to="/" className="admin-sidebar-brand">
          <span className="brand-mark">ML</span>
          <span>ML Lab</span>
        </Link>

        <div className="admin-sidebar-label">WORKSPACE</div>

        <a href="#admin-overview" className="admin-side-link active">
          <span>▦</span> Overview
        </a>
        <a href="#admin-projects" className="admin-side-link">
          <span>▤</span> Projects
        </a>
        <button
          type="button"
          className="admin-side-link"
          onClick={openNewProject}
        >
          <span>＋</span> Add project
        </button>

        <div className="admin-sidebar-bottom">
          <span className="admin-online-dot" />
          API connected
          <button type="button" className="admin-side-link" onClick={handleLogout}> Sign out </button>
          <Link to="/">View public site ↗</Link>
        </div>
      </aside>

      <section className="admin-main">
        <header className="admin-topbar">
          <div>
            <span className="admin-breadcrumb">ML LAB / ADMINISTRATION</span>
            <h1>Dashboard</h1>
          </div>
          <span className="admin-preview-label">FLASK API</span>
        </header>

        <div className="admin-preview-warning">
  Project management and file uploads are handled by the Flask API.
  File storage is configured through Neon Object Storage.
</div>

        <section className="admin-stats" id="admin-overview">
          <article className="admin-stat-card">
            <span>Total projects</span>
            <strong>{projectList.length}</strong>
            <small>Loaded from API</small>
          </article>
          <article className="admin-stat-card">
            <span>Published status</span>
            <strong>{publishedCount}</strong>
            <small>Publicly visible</small>
          </article>
          <article className="admin-stat-card">
            <span>Draft projects</span>
            <strong>{projectList.length - publishedCount}</strong>
            <small>Saved as drafts</small>
          </article>
        </section>

        {message && (
          <div className="admin-success-message" role="status">
            {message}
            <button onClick={() => setMessage("")} type="button">×</button>
          </div>
        )}

        {error && (
          <div className="admin-error-message" role="alert">
            {error}
            <button onClick={() => setError("")} type="button">×</button>
          </div>
        )}

        {showForm && (
          <section className="admin-form-panel" id="admin-project-form">
            <div className="admin-panel-heading">
              <div>
                <span className="admin-breadcrumb">PROJECT CONTENT</span>
                <h2>{editingSlug ? "Edit project" : "Add a project"}</h2>
              </div>
              <button
                type="button"
                className="admin-close-button"
                onClick={() => setShowForm(false)}
              >
                Close ×
              </button>
            </div>

            <form onSubmit={saveProject} className="admin-project-form">
              <div className="admin-form-grid">
                <label>
                  Project title *
                  <input
                    name="title"
                    value={form.title}
                    onChange={updateField}
                    placeholder="e.g. House Price Prediction"
                    required
                  />
                </label>

                <label>
                  URL slug
                  <input
                    name="slug"
                    value={form.slug}
                    onChange={updateField}
                    placeholder="house-price-prediction (optional)"
                    disabled={Boolean(editingSlug)}
                  />
                </label>

                <label>
                  Category *
                  <select
                    name="category"
                    value={form.category}
                    onChange={updateField}
                  >
                    <option>Regression</option>
                    <option>Classification</option>
                    <option>Clustering</option>
                  </select>
                </label>

                <label>
                  Status
                  <select
                    name="status"
                    value={form.status}
                    onChange={updateField}
                  >
                    <option>Draft</option>
                    <option>Published</option>
                  </select>
                </label>
              </div>

              <label>
                Short description *
                <textarea
                  name="description"
                  value={form.description}
                  onChange={updateField}
                  rows="3"
                  placeholder="A short introduction to this experiment..."
                  required
                />
              </label>

              <label>
                Dataset
                <input
                  name="dataset"
                  value={form.dataset}
                  onChange={updateField}
                  placeholder="Dataset name and useful details"
                />
              </label>

              <label>
                Algorithms (one per line)
                <textarea
                  name="algorithms"
                  value={form.algorithms}
                  onChange={updateField}
                  rows="3"
                  placeholder={"Linear Regression\nRandom Forest"}
                />
              </label>

              <label>
                Problem statement
                <textarea
                  name="problem"
                  value={form.problem}
                  onChange={updateField}
                  rows="4"
                />
              </label>

              <label>
                Objectives (one per line)
                <textarea
                  name="objective"
                  value={form.objective}
                  onChange={updateField}
                  rows="4"
                  placeholder={"Understand the dataset\nTrain models\nEvaluate results"}
                />
              </label>

              <label>
                Workflow (one step per line)
                <textarea
                  name="workflow"
                  value={form.workflow}
                  onChange={updateField}
                  rows="4"
                  placeholder={"Data collection\nData cleaning\nModel training"}
                />
              </label>

              <label>
                Evaluation metrics (one per line)
                <textarea
                  name="evaluation"
                  value={form.evaluation}
                  onChange={updateField}
                  rows="3"
                  placeholder={"Accuracy\nPrecision\nRecall"}
                />
              </label>

              <label>
                Best Model
                <input
                  name="resultsBestModel"
                  value={form.resultsBestModel}
                  onChange={updateField}
                />
              </label>

              <label>
                Primary Evaluation Metric
                <select
                  name="resultsPrimaryMetric"
                  value={form.resultsPrimaryMetric}
                  onChange={updateField}
                >
                  <option value="Test R²">Test R²</option>
                  <option value="Test Accuracy">Test Accuracy</option>
                  <option value="Test Precision">Test Precision</option>
                  <option value="Test Recall">Test Recall</option>
                </select>
              </label>

              <label>
                Training Score
                <input
                  name="resultsTrainScore"
                  value={form.resultsTrainScore}
                  onChange={updateField}
                />
              </label>

              <label>
                Dataset Rows
                <input
                  name="resultsDatasetRows"
                  value={form.resultsDatasetRows}
                  onChange={updateField}
                />
              </label>

              <label>
                Dataset Columns
                <input
                  name="resultsDatasetColumns"
                  value={form.resultsDatasetColumns}
                  onChange={updateField}
                />
              </label>

              <label>
                Missing Values
                <input
                  name="resultsMissingValues"
                  value={form.resultsMissingValues}
                  onChange={updateField}
                />
              </label>

              <label>
                Models (one per line)
                <textarea
                  name="resultsModels"
                  value={form.resultsModels}
                  onChange={updateField}
                  rows="4"
                />
              </label>

              <label>
                Summary
                <textarea
                  name="resultsSummary"
                  value={form.resultsSummary}
                  onChange={updateField}
                  rows="4"
                />
              </label>

	            <div className="admin-form-divider">
  Experiment results
</div>

<label>
  Best performing model
  <input
    name="resultsBestModel"
    value={form.resultsBestModel}
    onChange={updateField}
    placeholder="Random Forest Regressor"
  />
</label>

<label>
  Primary evaluation metric
  <input
    name="resultsPrimaryMetric"
    value={form.resultsPrimaryMetric}
    onChange={updateField}
    placeholder="Test R²"
  />
</label>

<label>
  Models and their scores (one per line)
  <textarea
    name="resultsModels"
    value={form.resultsModels}
    onChange={updateField}
    rows="6"
    placeholder={"Linear Regression | 0.75\nRandom Forest Regressor | 0.82\nGradient Boosting | 0.84"}
  />
  <small>Format: Model name | Score</small>
</label>

<div className="admin-form-grid">
  <label>
    Training score
    <input
      type="number"
      step="any"
      name="resultsTrainScore"
      value={form.resultsTrainScore}
      onChange={updateField}
    />
  </label>

  <label>
    Dataset rows
    <input
      type="number"
      name="resultsDatasetRows"
      value={form.resultsDatasetRows}
      onChange={updateField}
    />
  </label>

  <label>
    Dataset columns
    <input
      type="number"
      name="resultsDatasetColumns"
      value={form.resultsDatasetColumns}
      onChange={updateField}
    />
  </label>

  <label>
    Initially missing values
    <input
      type="number"
      name="resultsMissingValues"
      value={form.resultsMissingValues}
      onChange={updateField}
    />
  </label>
</div>

<label>
  Results interpretation / comparison summary
  <textarea
    name="resultsSummary"
    value={form.resultsSummary}
    onChange={updateField}
    rows="3"
    placeholder="Explain which model performed best and what the comparison shows."
  />
</label>
              <div className="admin-form-divider">
                  Notebook and visualizations
              </div>

              <section className="admin-upload-section">
              <h3>Jupyter Notebook</h3>
              <p>Select your original .ipynb file. Flask validates it, converts it to HTML, and stores both versions.
              </p>

  <input
    type="file"
    accept=".ipynb,application/json"
    onChange={(event) => {
      const file = event.target.files?.[0] || null;

      if (file && !file.name.toLowerCase().endsWith(".ipynb")) {
        setError("Please select a Jupyter .ipynb file.");
        event.target.value = "";
        setNotebookFile(null);
        return;
      }

      setError("");
      setNotebookFile(file);
    }}
  />

  {notebookFile && (
    <p className="admin-selected-file">
      Selected notebook: {notebookFile.name}
    </p>
  )}

  {!notebookFile && (
    <p className="admin-upload-hint">
      No new notebook selected.
    </p>
  )}
</section>

<section className="admin-upload-section">
  <h3>Experiment graphs and images</h3>

  <p>
    Select multiple images, such as actual model evaluation
    graphs, charts and other experiment outputs.
  </p>

  <input
    type="file"
    accept="image/png,image/jpeg,image/webp"
    multiple
    onChange={(event) => {
      const files = Array.from(event.target.files || []);

      const validFiles = files.filter((file) =>
        ["image/png", "image/jpeg", "image/webp"].includes(file.type)
      );

      if (validFiles.length !== files.length) {
        setError("Only PNG, JPG and WEBP images are accepted.");
      } else {
        setError("");
      }

      setVisualizationFiles(validFiles);
    }}
  />

  {visualizationFiles.length > 0 && (
    <div className="admin-selected-files">
      <strong>Selected images:</strong>

      {visualizationFiles.map((file, index) => (
        <div key={`${file.name}-${index}`}>
          {index + 1}. {file.name}
        </div>
      ))}
    </div>
  )}

  <p className="admin-upload-hint">
    Images upload with captions generated from their filenames. You can refine captions in a later content-editing pass.
  </p>
</section>
              <label>
                Notebook GitHub URL
                <input
                  name="notebookGithub"
                  value={form.notebookGithub}
                  onChange={updateField}
                  placeholder="https://github.com/..."
                />
              </label>

              <label>
                Hosted notebook HTML URL (optional)
                <input
                  name="notebookHtml"
                  value={form.notebookHtml}
                  onChange={updateField}
                  placeholder="https://.../notebook.html"
                />
              </label>

              <label>
                Project source code URL
                <input
                  name="sourceUrl"
                  value={form.sourceUrl}
                  onChange={updateField}
                  placeholder="https://github.com/..."
                />
              </label>

              <div className="admin-form-actions">
                <button type="button" onClick={() => setShowForm(false)}>
                  Cancel
                </button>
                <button type="submit" className="admin-primary-button" disabled={saving}>
                  {saving ? "Saving..." : editingSlug ? "Save changes" : "Add project"}
                </button>
              </div>
            </form>
          </section>
        )}

        <section className="admin-project-section" id="admin-projects">
          <div className="admin-project-heading">
            <div>
              <span className="admin-breadcrumb">CONTENT MANAGEMENT</span>
              <h2>Your projects</h2>
            </div>
            <button
              className="admin-primary-button"
              onClick={openNewProject}
              type="button"
            >
              ＋ Add project
            </button>
          </div>

          <div className="admin-filters">
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search projects..."
              aria-label="Search projects"
            />

            <select
              value={categoryFilter}
              onChange={(event) => setCategoryFilter(event.target.value)}
              aria-label="Filter by category"
            >
              <option>All</option>
              <option>Regression</option>
              <option>Classification</option>
              <option>Clustering</option>
            </select>

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              aria-label="Filter by status"
            >
              <option>All</option>
              <option>Draft</option>
              <option>Published</option>
            </select>
          </div>

          <div className="admin-project-list">
            {loading && <div className="admin-empty-state"><p>Loading projects from the server...</p></div>}
            {!loading && filteredProjects.map((project) => (
              <article className="admin-project-row" key={project.slug}>
                <div className="admin-project-symbol">ML</div>

                <div className="admin-project-info">
                  <h3>{project.title}</h3>
                  <p>{project.category} · {project.dataset || "Dataset not specified"}</p>
                  <span
                    className={
                      project.status === "Published"
                        ? "admin-status published"
                        : "admin-status draft"
                    }
                  >
                    {project.status || "Draft"}
                  </span>
                </div>

                <div className="admin-project-actions">
                  <button
                    type="button"
                    onClick={() => changeStatus(project)}
                  >
                    {project.status === "Published" ? "Unpublish" : "Publish"}
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditProject(project)}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="admin-delete-button"
                    onClick={() => deleteProject(project.slug)}
                  >
                    Delete
                  </button>
                </div>
              </article>
            ))}

            {!loading && filteredProjects.length === 0 && (
              <div className="admin-empty-state">
                <h3>No matching projects</h3>
                <p>Try another search or add a new project.</p>
              </div>
            )}
          </div>
        </section>
      </section>
    </main>
  );
}
