import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { getPublishedProjects } from "../data/projectStore";

export default function Projects() {
  const [filter, setFilter] = useState("All");
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getPublishedProjects()
      .then((items) => { if (active) setProjects(items); })
      .catch((loadError) => { if (active) setError(loadError.message || "Unable to load projects."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const visibleProjects = useMemo(() => (
    filter === "All" ? projects : projects.filter((project) => project.category === filter)
  ), [filter, projects]);

  return (
    <main className="inner-page">
      <div className="page-heading">
        <span className="eyebrow">THE EXPERIMENTS</span>
        <h1>Machine Learning Projects</h1>
        <p>Explore practical experiments, datasets, algorithms and the process of solving problems with machine learning.</p>
      </div>

      <div className="filter-bar" aria-label="Filter projects by category">
        {["All", "Regression", "Classification", "Clustering"].map((item) => (
          <button key={item} type="button" className={filter === item ? "filter active" : "filter"}
            onClick={() => setFilter(item)} aria-pressed={filter === item}>{item}</button>
        ))}
      </div>

      {loading && <p className="projects-empty">Loading published projects...</p>}
      {error && <p className="projects-empty" role="alert">{error}</p>}

      {!loading && !error && <div className="projects-grid">
        {visibleProjects.map((project, index) => (
          <article className="project-card" key={project.slug}>
            <div className="project-preview">
              <div className={`preview-chart preview-chart-${index + 1}`}>
                <span /><span /><span /><span /><span /><span /><span />
              </div>
              <span className="project-category">{project.category}</span>
              <span className="project-preview-index">EXPERIMENT / {String(index + 1).padStart(2, "0")}</span>
            </div>
            <div className="project-body">
              <h2>{project.title}</h2>
              <p>{project.description}</p>
              <div className="project-meta">
                <span><b>Dataset</b>{project.dataset || "Not specified"}</span>
                <span><b>Algorithms</b>{(project.algorithms || []).join(", ") || "Not specified"}</span>
              </div>
              <div className="project-result">
                <span className="project-status">{project.status}</span>
                <Link to={`/projects/${project.slug}`} className="project-details-link">Explore project <span aria-hidden="true">↗</span></Link>
              </div>
            </div>
          </article>
        ))}
      </div>}
      {!loading && !error && visibleProjects.length === 0 && <p className="projects-empty">No published projects in this category yet.</p>}
    </main>
  );
}
