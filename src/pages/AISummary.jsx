import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { getPublishedProjects } from "../data/projectStore";
import { generateProjectSummary } from "../api/projects";

export default function AISummary() {
  const [searchParams] = useSearchParams();
  const [projects, setProjects] = useState([]);
  const [selectedSlug, setSelectedSlug] = useState(searchParams.get("project") || "");
  const [summary, setSummary] = useState("");
  const [summaryTitle, setSummaryTitle] = useState("");
  const [loadingProjects, setLoadingProjects] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getPublishedProjects()
      .then((items) => {
        if (!active) return;
        setProjects(items);
        const requested = searchParams.get("project");
        if (requested && items.some((item) => item.slug === requested)) {
          setSelectedSlug(requested);
        } else if (items.length) {
          setSelectedSlug((current) => items.some((item) => item.slug === current) ? current : items[0].slug);
        }
      })
      .catch((loadError) => { if (active) setError(loadError.message || "Unable to load published projects."); })
      .finally(() => { if (active) setLoadingProjects(false); });
    return () => { active = false; };
  }, [searchParams]);

  async function handleGenerate() {
    if (!selectedSlug || generating) return;
    setGenerating(true);
    setError("");
    setSummary("");
    setSummaryTitle("");
    try {
      const result = await generateProjectSummary(selectedSlug);
      setSummary(result.summary || "");
      setSummaryTitle(result.project?.title || "Project summary");
    } catch (generationError) {
      setError(generationError.message || "Could not generate the summary. Please try again.");
    } finally {
      setGenerating(false);
    }
  }

  return (
    <main className="inner-page ai-summary-page">
      <div className="page-heading ai-summary-heading">
        <span className="eyebrow">ML LAB / AI ASSISTANT</span>
        <h1>Understand a project <span>quickly.</span></h1>
        <p>Select one of the published machine-learning projects and get a concise overview of its problem, approach, algorithms and recorded findings.</p>
      </div>

      <section className="ai-summary-panel" aria-label="Generate an AI project summary">
        <div className="ai-summary-panel-top">
          <span className="ai-summary-indicator" />
          <span>PROJECT SUMMARY GENERATOR</span>
          <span className="ai-summary-powered">POWERED BY GEMINI</span>
        </div>

        <label className="ai-summary-label" htmlFor="ai-project-select">Choose a published project</label>
        <select
          id="ai-project-select"
          className="ai-project-select"
          value={selectedSlug}
          onChange={(event) => { setSelectedSlug(event.target.value); setSummary(""); setSummaryTitle(""); setError(""); }}
          disabled={loadingProjects || projects.length === 0}
        >
          {loadingProjects && <option value="">Loading projects...</option>}
          {!loadingProjects && projects.length === 0 && <option value="">No published projects available</option>}
          {projects.map((project) => (
            <option value={project.slug} key={project.slug}>{project.title} · {project.category}</option>
          ))}
        </select>

        <button className="ai-generate-button" type="button" onClick={handleGenerate}
          disabled={!selectedSlug || generating || loadingProjects || projects.length === 0}>
          {generating ? <><span className="ai-loading-dot" /> Generating summary...</> : <>✳ Generate quick summary <span aria-hidden="true">↗</span></>}
        </button>

        {error && <p className="ai-summary-error" role="alert">{error}</p>}

        {summary && (
          <article className="ai-summary-result" aria-live="polite">
            <div className="ai-result-kicker">GENERATED PROJECT OVERVIEW</div>
            <h2>{summaryTitle}</h2>
            <div className="ai-result-text">{summary}</div>
            <p className="ai-result-note">Generated from the information saved for this published project.</p>
          </article>
        )}

        {!summary && !error && !generating && !loadingProjects && projects.length > 0 && (
          <p className="ai-summary-hint">Your summary will appear here. It uses the project's published information and does not change your project data.</p>
        )}
        {!loadingProjects && projects.length === 0 && !error && (
          <p className="ai-summary-hint">Once a project is published from the admin dashboard, it will appear here.</p>
        )}
      </section>
    </main>
  );
}
