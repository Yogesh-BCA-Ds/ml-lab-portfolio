import { Link, useParams } from "react-router-dom";
import { getPublishedProjects } from "../data/projectStore";

export default function NotebookViewer() {
  const { slug } = useParams();

  const project = getPublishedProjects().find(
  (item) => item.slug === slug
);

  const notebook = project?.notebook;

  if (!project || !notebook?.htmlUrl) {
    return (
      <main className="inner-page notebook-page">
        <div className="notebook-empty">
          <span className="detail-eyebrow">
            ML LAB / NOTEBOOK
          </span>

          <h1>Notebook not available yet.</h1>

          <p>
            The notebook for this experiment has not
            been published yet.
          </p>

          <Link
            className="detail-back-link"
            to={project ? `/projects/${slug}` : "/projects"}
          >
            ← Back to projects
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="inner-page notebook-page">
      <Link
        className="detail-back-link"
        to={`/projects/${project.slug}`}
      >
        ← Back to project
      </Link>

      <header className="notebook-header">
        <div>
          <span className="detail-eyebrow">
            ML LAB / EXPERIMENT NOTEBOOK
          </span>

          <h1>{notebook.title || project.title}</h1>

          <p>
            {notebook.description || project.description}
          </p>
        </div>

        <div className="notebook-actions">
          <a
            href={notebook.htmlUrl}
            target="_blank"
            rel="noreferrer"
            className="notebook-action"
          >
            Open separately ↗
          </a>

          <a
            href={notebook.downloadUrl || notebook.htmlUrl}
            download
            className="notebook-action primary"
          >
            Download HTML ↓
          </a>

          {notebook.ipynbUrl && (
            <a
              href={notebook.ipynbUrl}
              download
              className="notebook-action"
            >
              Download .ipynb ↓
            </a>
          )}

          {notebook.githubUrl && (
            <a
              href={notebook.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="notebook-action"
            >
              GitHub source ↗
            </a>
          )}
        </div>
      </header>

      <section className="notebook-container">
        <div className="notebook-toolbar">
          <span>NOTEBOOK VIEWER</span>
          <span>{project.category.toUpperCase()}</span>
        </div>

        <iframe
          className="notebook-frame"
          src={notebook.htmlUrl}
          title={`${project.title} notebook`}
          loading="lazy"
          sandbox="allow-scripts allow-downloads"
          referrerPolicy="no-referrer"
        />
      </section>
    </main>
  );
}

