import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getPublishedProjects } from "../data/projectStore";

function DetailSection({ number, title, children, className = "" }) {
  return (
    <section className={`detail-section ${className}`.trim()}>
      <div className="detail-section-number">{number}</div>
      <div className="detail-section-content">
        <h2>{title}</h2>
        {children}
      </div>
    </section>
  );
}

function ResultsPanel({ results }) {
  if (!results) return null;

  return (
    <DetailSection number="05" title="Experiment results">
      <p className="results-intro">
        Model comparison using the test-set R² values reported
        in the notebook. Higher R² indicates that the model
        explains more variation in the target values.
      </p>

      <div className="results-highlight-grid">
        <article className="result-highlight">
          <span>BEST PERFORMING MODEL</span>
          <strong className="best-model-name">{results.bestModel || "Not specified"}</strong>
          <small>Selected model</small>
        </article>

        <article className="result-highlight">
          <span>TRAINING R²</span>
          <strong>{results.trainScore.toFixed(4)}</strong>
          <small>Random Forest Regressor</small>
        </article>
      </div>

      <div className="result-chart-card">
        <div className="result-chart-heading">
          <div>
            <h3>Model performance comparison</h3>
            <p>Test-set R² · higher is better</p>
          </div>
          <span className="chart-unit">R²</span>
        </div>

        <div className="result-bars">
          {results.models.map((model) => (
            <div className="result-bar-row" key={model.name}>
              <div className="result-bar-label">
                <span>{model.name}</span>
                <strong>{model.testR2.toFixed(4)}</strong>
              </div>

              <div
                className="result-bar-track"
                role="img"
                aria-label={`${model.name}: test R squared ${model.testR2.toFixed(4)}`}
              >
                <div
                  className={`result-bar-fill ${
                    model.name === results.bestModel ? "best" : ""
                  }`}
                  style={{
                    width: `${Math.max(
                      0,
                      Math.min(100, model.testR2 * 100)
                    )}%`
                  }}
                />
              </div>
            </div>
          ))}
        </div>

        <p className="chart-footnote">
          Values are taken from the experiment notebook.
          The linear regression value shown is the improved
          model reported after feature engineering.
        </p>
      </div>

      <div className="dataset-facts-grid">
        <div>
          <strong>{results.datasetRows.toLocaleString("en-IN")}</strong>
          <span>Dataset rows</span>
        </div>

        <div>
          <strong>{results.datasetColumns}</strong>
          <span>Dataset columns</span>
        </div>

        <div>
          <strong>{results.missingTotalBedrooms}</strong>
          <span>Initially missing bedroom values</span>
        </div>
      </div>

      <div className="detail-honesty-note">
        <strong>Interpretation:</strong> {results.trainTestNote}
      </div>
    </DetailSection>
  );
}

export default function ProjectDetail() {
  const { slug } = useParams();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    getPublishedProjects()
      .then((items) => {
        if (active) setProject(items.find((item) => item.slug === slug) || null);
      })
      .catch((loadError) => {
        if (active) setError(loadError.message || "Unable to load this project.");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [slug]);

  if (loading) {
    return <main className="inner-page detail-page"><p>Loading project...</p></main>;
  }

  if (error) {
    return <main className="inner-page detail-page"><p role="alert">{error}</p><Link className="detail-back-link" to="/projects">← Back to projects</Link></main>;
  }

  if (!project) {
    return (
      <main className="inner-page detail-page">
        <div className="detail-not-found">
          <span className="eyebrow">
            404 / EXPERIMENT NOT FOUND
          </span>

          <h1>This project isn't here.</h1>

          <p>
            The project may have moved or the address may
            be incorrect.
          </p>

          <Link className="detail-back-link" to="/projects">
            ← Back to projects
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="inner-page detail-page">
      <Link className="detail-back-link" to="/projects">
        ← All projects
      </Link>

      <header className="detail-hero">
        <div className="detail-hero-glow" />

        <div className="detail-hero-copy">
          <div className="detail-eyebrow">
            ML LAB / EXPERIMENT FILE
          </div>

          <span className="detail-category">
            {project.category}
          </span>

          <h1>{project.title}</h1>

          <p>{project.description}</p>

          <div className="detail-hero-meta">
            <span>
              <small>DATASET</small>
              {project.dataset}
            </span>

            <span>
              <small>STATUS</small>
              {project.status}
            </span>
          </div>
        </div>

        <div className="detail-visual" aria-hidden="true">
          <div className="detail-visual-ring ring-one" />
          <div className="detail-visual-ring ring-two" />
          <div className="detail-visual-core">ML</div>

          <span className="detail-visual-label">
            {project.category.toUpperCase()} / EXPERIMENT
          </span>
        </div>
      </header>

      <div className="detail-layout">
        <div className="detail-main">

          <DetailSection number="01" title="The problem">
            <p>{project.problem}</p>
          </DetailSection>

          <DetailSection
            number="02"
            title="What this experiment explores"
          >
            <ul className="detail-list">
              {(project.objective || []).map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </DetailSection>

          <DetailSection
            number="03"
            title="Approach & workflow"
          >
            <div className="detail-workflow">
              {(project.workflow || []).map((step, index) => (
                <div className="workflow-step" key={step}>
                  <span>
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <strong>{step}</strong>
                </div>
              ))}
            </div>
          </DetailSection>

          <DetailSection
            number="04"
            title="Models & evaluation"
          >
            <h3 className="detail-subheading">
              Algorithms used / planned
            </h3>

            <div className="detail-tags">
              {(project.algorithms || []).map((item) => (
                <span key={item}>{item}</span>
              ))}
            </div>

            <h3 className="detail-subheading detail-subheading-spaced">
              Evaluation methods
            </h3>

            <div className="detail-tags muted-tags">
              {(project.evaluation || []).map((item) => (
                <span key={item}>{item}</span>
              ))}
            </div>

            {!project.results && (
              <p className="detail-honesty-note">
                This project is currently a content template.
                Results will appear once the experiment outputs
                have been verified and published.
              </p>
            )}
          </DetailSection>

          {Array.isArray(project.visualizations) && project.visualizations.length > 0 && (
            <DetailSection number="06" title="Experiment visualizations">
              <div className="project-visualization-gallery">
                {project.visualizations.map((visualization, index) => (
                  <figure className="project-visualization-item" key={`${visualization.url}-${index}`}>
                    <a href={visualization.url} target="_blank" rel="noreferrer">
                      <img src={visualization.url} alt={visualization.caption || `Experiment visualization ${index + 1}`} loading="lazy" />
                    </a>
                    {visualization.caption && <figcaption>{visualization.caption}</figcaption>}
                  </figure>
                ))}
              </div>
            </DetailSection>
          )}

          <ResultsPanel results={project.results} />

        </div>

        <aside className="detail-sidebar">
          <div className="detail-side-panel">
            <span className="detail-side-kicker">
              EXPERIMENT MATERIAL
            </span>

            <h2>Explore the work</h2>

            <p>
              Open the documented notebook or visit the source
              repository when a link is available.
            </p>

            {project.notebook?.htmlUrl ? (
              <Link
                className="detail-resource-link primary-resource"
                to={`/projects/${project.slug}/notebook`}
              >
                View experiment notebook ↗
              </Link>
            ) : (
              <span className="detail-resource-disabled">
                Notebook not published yet
              </span>
            )}

            {project.sourceUrl ? (
              <a
                className="detail-resource-link"
                href={project.sourceUrl}
                target="_blank"
                rel="noreferrer"
              >
                Source code ↗
              </a>
            ) : (
              <span className="detail-resource-disabled">
                Source link not added yet
              </span>
            )}
          </div>

          <div className="detail-side-note">
            <span className="detail-side-kicker">
              LAB NOTE
            </span>

            <p>
              Project information and results are kept separate
              from the page layout so they can later be managed
              through the admin dashboard.
            </p>
          </div>
        </aside>
      </div>
    </main>
  );
}
