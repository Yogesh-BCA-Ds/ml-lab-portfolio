import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getPublishedProjects } from "../data/projectStore";

export default function NotebookViewer() {
  const { slug } = useParams();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    getPublishedProjects()
      .then((items) => { if (active) setProject(items.find((item) => item.slug === slug) || null); })
      .catch((loadError) => { if (active) setError(loadError.message || "Unable to load notebook details."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [slug]);

  const notebook = project?.notebook;

  if (loading) return <main className="inner-page notebook-page"><p>Loading notebook...</p></main>;
  if (error || !project || !notebook?.htmlUrl) {
    return (
      <main className="inner-page notebook-page">
        <div className="notebook-empty">
          <span className="detail-eyebrow">ML LAB / NOTEBOOK</span>
          <h1>{error ? "Notebook could not be loaded." : "Notebook not available yet."}</h1>
          <p>{error || "The notebook for this experiment has not been published yet."}</p>
          <Link className="detail-back-link" to={project ? `/projects/${slug}` : "/projects"}>← Back to projects</Link>
        </div>
      </main>
    );
  }

  return (
    <main className="inner-page notebook-page">
      <Link className="detail-back-link" to={`/projects/${project.slug}`}>← Back to project</Link>
      <header className="notebook-header">
        <div>
          <span className="detail-eyebrow">ML LAB / EXPERIMENT NOTEBOOK</span>
          <h1>{notebook.title || project.title}</h1>
          <p>{notebook.description || project.description}</p>
        </div>
        <div className="notebook-actions">
          <a href={notebook.htmlUrl} target="_blank" rel="noreferrer" className="notebook-action">Open separately ↗</a>
          <a href={notebook.downloadUrl || notebook.htmlUrl} download className="notebook-action primary">Download HTML ↓</a>
          {notebook.ipynbUrl && <a href={notebook.ipynbUrl} download className="notebook-action">Download .ipynb ↓</a>}
          {notebook.githubUrl && <a href={notebook.githubUrl} target="_blank" rel="noreferrer" className="notebook-action">GitHub source ↗</a>}
        </div>
      </header>
      <section className="notebook-container">
        <div className="notebook-toolbar"><span>NOTEBOOK VIEWER</span><span>{project.category.toUpperCase()}</span></div>
        <iframe className="notebook-frame" src={notebook.htmlUrl} title={`${project.title} notebook`} loading="lazy" sandbox="allow-scripts allow-downloads" referrerPolicy="no-referrer" />
      </section>
    </main>
  );
}
