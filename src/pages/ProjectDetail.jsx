import { Link, useParams } from "react-router-dom";
import { projects } from "../data/projects";

function DetailSection({ number, title, children }) {
  return (
    <section className="detail-section">
      <div className="detail-section-number">{number}</div>
      <div className="detail-section-content">
        <h2>{title}</h2>
        {children}
      </div>
    </section>
  );
}

export default function ProjectDetail() {
  const { slug } = useParams();
  const project = projects.find((item) => item.slug === slug);

  if (!project) {
    return (
      <main className="inner-page detail-page">
        <div className="detail-not-found">
          <span className="eyebrow">404 / EXPERIMENT NOT FOUND</span>
          <h1>This project isn't here.</h1>
          <p>The project may have moved or the address may be incorrect.</p>
          <Link className="detail-back-link" to="/projects">← Back to projects</Link>
        </div>
      </main>
    );
  }

  return (
    <main className="inner-page detail-page">
      <Link className="detail-back-link" to="/projects">← All projects</Link>

      <header className="detail-hero">
        <div className="detail-hero-glow" />
        <div className="detail-hero-copy">
          <div className="detail-eyebrow">ML LAB / EXPERIMENT FILE</div>
          <span className="detail-category">{project.category}</span>
          <h1>{project.title}</h1>
          <p>{project.description}</p>
          <div className="detail-hero-meta">
            <span><small>DATASET</small>{project.dataset}</span>
            <span><small>STATUS</small>{project.status}</span>
          </div>
        </div>
        <div className="detail-visual" aria-hidden="true">
          <div className="detail-visual-ring ring-one" />
          <div className="detail-visual-ring ring-two" />
          <div className="detail-visual-core">ML</div>
          <span className="detail-visual-label">{project.category.toUpperCase()} / 001</span>
        </div>
      </header>

      <div className="detail-layout">
        <div className="detail-main">
          <DetailSection number="01" title="The problem">
            <p>{project.problem}</p>
          </DetailSection>

          <DetailSection number="02" title="What this experiment explores">
            <ul className="detail-list">
              {project.objective.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </DetailSection>

          <DetailSection number="03" title="Approach & workflow">
            <div className="detail-workflow">
              {project.workflow.map((step, index) => (
                <div className="workflow-step" key={step}>
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <strong>{step}</strong>
                </div>
              ))}
            </div>
          </DetailSection>

          <DetailSection number="04" title="Models & evaluation">
            <h3 className="detail-subheading">Algorithms to explore</h3>
            <div className="detail-tags">
              {project.algorithms.map((item) => <span key={item}>{item}</span>)}
            </div>
            <h3 className="detail-subheading detail-subheading-spaced">Evaluation methods</h3>
            <div className="detail-tags muted-tags">
              {project.evaluation.map((item) => <span key={item}>{item}</span>)}
            </div>
            <p className="detail-honesty-note">Results and visualisations will be added after they are verified against the experiment notebook.</p>
          </DetailSection>
        </div>

        <aside className="detail-sidebar">
          <div className="detail-side-panel">
            <span className="detail-side-kicker">EXPERIMENT MATERIAL</span>
            <h2>Explore the work</h2>
            <p>The notebook and source links can be connected when the project files are ready to publish.</p>
            {project.notebookUrl ? (
              <a className="detail-resource-link primary-resource" href={project.notebookUrl} target="_blank" rel="noreferrer">View notebook ↗</a>
            ) : (
              <span className="detail-resource-disabled">Notebook not published yet</span>
            )}
            {project.sourceUrl ? (
              <a className="detail-resource-link" href={project.sourceUrl} target="_blank" rel="noreferrer">Source code ↗</a>
            ) : (
              <span className="detail-resource-disabled">Source link coming later</span>
            )}
          </div>
          <div className="detail-side-note">
            <span className="detail-side-kicker">LAB NOTE</span>
            <p>This page documents the experiment structure. It does not claim model results that have not yet been verified.</p>
          </div>
        </aside>
      </div>
    </main>
  );
}
