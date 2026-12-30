import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAdminAuth } from "../context/AdminAuthContext";
import { projects as initialProjects } from "../data/projects";

const STORAGE_KEY = "ml_lab_admin_projects_v1";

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
  sourceUrl: "",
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
  };
}

function loadProjects() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    const data = saved ? JSON.parse(saved) : initialProjects;

    return data.map((project) => ({
      ...project,
      status: project.status === "Published" ? "Published" : "Draft",
    }));
  } catch {
    return initialProjects.map((project) => ({
      ...project,
      status: "Draft",
    }));
  }
}

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { logout } = useAdminAuth();
  async function handleLogout() {
      await logout();
      navigate("/admin/login", { replace: true });
      }
  const [projectList, setProjectList] = useState(loadProjects);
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
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(projectList));
    } catch {
      setError("Could not save changes in browser storage.");
    }
  }, [projectList]);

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

  function saveProject(event) {
    event.preventDefault();
    setError("");
    setMessage("");

    if (!form.title.trim()) {
      setError("Project title is required.");
      return;
    }

    const slug = makeSlug(form.slug || form.title);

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

    const existing = projectList.find(
      (project) => project.slug === editingSlug
    );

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
      notebook: existing?.notebook
  ? {
      ...existing.notebook,
      title: form.title.trim(),
      description: form.description.trim(),
      githubUrl: form.notebookGithub.trim(),
    }
  : form.notebookGithub.trim()
    ? {
        title: form.title.trim(),
        description: form.description.trim(),
        githubUrl: form.notebookGithub.trim(),
      }
    : null,

visualizations: existing?.visualizations || [],
    };

    if (editingSlug) {
      setProjectList((current) =>
        current.map((project) =>
          project.slug === editingSlug ? updatedProject : project
        )
      );
      setMessage("Project updated in this browser.");
    } else {
      setProjectList((current) => [updatedProject, ...current]);
      setMessage("Project added in this browser.");
    }

    setShowForm(false);
    setEditingSlug(null);
    setForm(emptyForm);
  }

  function deleteProject(slug) {
    const project = projectList.find((item) => item.slug === slug);

    if (!window.confirm(`Delete "${project?.title}" from this browser?`)) {
      return;
    }

    setProjectList((current) =>
      current.filter((item) => item.slug !== slug)
    );
    setMessage("Project deleted from this browser.");
  }

  function changeStatus(project) {
    const nextStatus =
      project.status === "Published" ? "Draft" : "Published";

    setProjectList((current) =>
      current.map((item) =>
        item.slug === project.slug
          ? { ...item, status: nextStatus }
          : item
      )
    );

    setMessage(
      `Status changed to ${nextStatus}. This is only a local preview change.`
    );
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
          Local preview mode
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
          <span className="admin-preview-label">PREVIEW MODE</span>
        </header>

        <div className="admin-preview-warning">
          <strong>Preview only:</strong> Changes are saved in this browser.
          They do not update the public website or database yet. Secure
          publishing will be connected in Step 7.
        </div>

        <section className="admin-stats" id="admin-overview">
          <article className="admin-stat-card">
            <span>Total projects</span>
            <strong>{projectList.length}</strong>
            <small>In this browser</small>
          </article>
          <article className="admin-stat-card">
            <span>Published status</span>
            <strong>{publishedCount}</strong>
            <small>Local status only</small>
          </article>
          <article className="admin-stat-card">
            <span>Draft projects</span>
            <strong>{projectList.length - publishedCount}</strong>
            <small>Not marked published</small>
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

	      <div className="admin-form-divider">
                  Notebook and visualizations
              </div>

              <section className="admin-upload-section">
              <h3>Jupyter Notebook</h3>
              <p>Select your original .ipynb file. The backend will later
                 convert it into an HTML notebook and store both files.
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
    Image captions and permanent uploads will be handled
    when the backend is connected.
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
                <button type="submit" className="admin-primary-button">
                  {editingSlug ? "Save changes" : "Add project"}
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
            {filteredProjects.map((project) => (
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

            {filteredProjects.length === 0 && (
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
