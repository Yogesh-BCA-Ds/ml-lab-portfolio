
import { Link } from "react-router-dom";

const NetworkVisual = () => (
  <svg
    className="home-network-svg"
    viewBox="0 0 560 480"
    role="img"
    aria-label="Abstract interconnected neural network"
  >
    <defs>
      <radialGradient id="networkGlow">
        <stop offset="0%" stopColor="#70d9ff" stopOpacity=".3" />
        <stop offset="100%" stopColor="#70d9ff" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="networkLine" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#70d9ff" stopOpacity=".8" />
        <stop offset="100%" stopColor="#a78bfa" stopOpacity=".55" />
      </linearGradient>
    </defs>

    <circle cx="280" cy="230" r="210" fill="url(#networkGlow)" />
    <circle cx="280" cy="230" r="185" fill="none" stroke="#8dbfff" strokeOpacity=".18" />
    <circle cx="280" cy="230" r="145" fill="none" stroke="#8dbfff" strokeOpacity=".24" strokeDasharray="4 9" />
    <circle cx="280" cy="230" r="105" fill="none" stroke="#8dbfff" strokeOpacity=".18" />

    <g stroke="url(#networkLine)" strokeWidth="1.6" fill="none">
      <path d="M115 130 L205 85 L280 120 L370 80 L445 150" />
      <path d="M115 130 L165 235 L205 85 L280 230 L370 80" />
      <path d="M445 150 L395 245 L370 80 L280 230 L165 235" />
      <path d="M165 235 L205 365 L280 230 L355 370 L395 245" />
      <path d="M205 365 L280 405 L355 370" />
      <path d="M115 130 L280 230 L445 150" />
      <path d="M205 85 L355 370" />
      <path d="M370 80 L205 365" />
      <path d="M165 235 L395 245" />
      <path d="M280 120 L280 405" />
    </g>

    <g fill="#b9eaff" stroke="#d8f5ff" strokeWidth="2">
      <circle cx="115" cy="130" r="6" />
      <circle cx="205" cy="85" r="7" />
      <circle cx="280" cy="120" r="5" />
      <circle cx="370" cy="80" r="7" />
      <circle cx="445" cy="150" r="6" />
      <circle cx="165" cy="235" r="7" />
      <circle cx="395" cy="245" r="7" />
      <circle cx="205" cy="365" r="6" />
      <circle cx="280" cy="405" r="5" />
      <circle cx="355" cy="370" r="7" />
    </g>

    <circle cx="280" cy="230" r="28" fill="#70d9ff" opacity=".12" />
    <circle cx="280" cy="230" r="12" fill="#b9eaff" />
    <circle cx="280" cy="230" r="4" fill="#ffffff" />
  </svg>
);

const areas = [
  {
    number: "01",
    title: "Regression",
    subtitle: "Understanding continuous outcomes",
    description:
      "Exploring relationships between variables and building models that estimate numerical values.",
    tags: ["Prediction", "Model evaluation"],
  },
  {
    number: "02",
    title: "Classification",
    subtitle: "Learning to distinguish patterns",
    description:
      "Working with labelled data to build models that identify categories and make informed predictions.",
    tags: ["Classification", "Performance metrics"],
  },
  {
    number: "03",
    title: "Clustering",
    subtitle: "Discovering hidden structures",
    description:
      "Investigating similarities in data and grouping observations without predefined labels.",
    tags: ["Unsupervised learning", "Segmentation"],
  },
];

export default function Home() {
  return (
    <main className="home-page">
      <section className="home-hero">
        <div className="home-hero-grid" />

        <div className="home-hero-inner">
          <div className="home-copy">
            <div className="home-eyebrow">
              <span className="home-eyebrow-line" />
              MACHINE LEARNING PORTFOLIO
            </div>

            <h1>
              Exploring data.
              <br />
              Building <span>intelligence.</span>
              <br />
              One model at a time.
            </h1>

            <p className="home-intro">
              A personal space for machine learning experiments, practical
              problem solving, data exploration and the process of turning
              ideas into working models.
            </p>

            <div className="home-actions">
              <Link to="/projects" className="home-button home-button-primary">
                Explore projects <span aria-hidden="true">↗</span>
              </Link>
              <Link to="/about" className="home-button home-button-secondary">
                About my journey
              </Link>
            </div>

            <div className="home-note">
              <span className="home-status-dot" />
              LEARN · EXPERIMENT · IMPROVE
            </div>
          </div>

          <div className="home-visual">
            <div className="home-visual-top">
              <span>FIG. 01 / NEURAL SYSTEM</span>
              <span>ML LAB</span>
            </div>

            <div className="home-visual-art">
              <div className="home-orbit home-orbit-one" />
              <div className="home-orbit home-orbit-two" />
              <NetworkVisual />
              <div className="home-visual-label">
                <span>NEURAL NETWORK</span>
                <span>CONNECTED SYSTEMS / 001</span>
              </div>
            </div>

            <div className="home-visual-ai-action">
              <Link to="/ai-summary" className="home-ai-link">
                <span className="home-ai-sparkle" aria-hidden="true">✳</span> Get an AI project summary <span aria-hidden="true">↗</span>
              </Link>
            </div>

            <div className="home-visual-bottom">
              <span>DATA IN</span>
              <span className="home-visual-dash" />
              <span>MODEL</span>
              <span className="home-visual-dash" />
              <span>INSIGHT</span>
            </div>
          </div>
        </div>

        <div className="home-scroll-cue">
          <span />
          SCROLL TO EXPLORE
        </div>
      </section>

      <section className="home-focus">
        <div className="home-section-heading">
          <div>
            <div className="home-section-kicker">THE AREAS I EXPLORE</div>
            <h2>Learning through <span>experimentation.</span></h2>
          </div>
          <p>
            Different approaches, one goal: understanding data and building
            models that solve meaningful problems.
          </p>
        </div>

        <div className="home-area-grid">
          {areas.map((area) => (
            <Link
              to="/projects"
              className="home-area-card"
              key={area.number}
            >
              <div className="home-area-top">
                <span>{area.number} / 03</span>
                <span className="home-area-arrow" aria-hidden="true">↗</span>
              </div>

              <div className="home-area-mark">
                {area.number === "01" && (
                  <svg viewBox="0 0 80 54" aria-hidden="true">
                    <path d="M7 45 L27 31 L43 35 L70 8" />
                    <path d="M59 8 H70 V19" />
                    <path className="home-mark-muted" d="M7 49 H74" />
                  </svg>
                )}
                {area.number === "02" && (
                  <svg viewBox="0 0 80 54" aria-hidden="true">
                    <circle cx="25" cy="18" r="7" />
                    <circle cx="53" cy="15" r="7" />
                    <circle cx="39" cy="39" r="7" />
                    <path d="M31 20 L47 17 M29 24 L36 33 M49 22 L43 33" />
                  </svg>
                )}
                {area.number === "03" && (
                  <svg viewBox="0 0 80 54" aria-hidden="true">
                    <circle cx="24" cy="18" r="4" />
                    <circle cx="34" cy="13" r="4" />
                    <circle cx="28" cy="28" r="4" />
                    <circle cx="57" cy="30" r="4" />
                    <circle cx="62" cy="19" r="4" />
                    <circle cx="51" cy="40" r="4" />
                    <path d="M24 18 L34 13 L28 28 M57 30 L62 19 L51 40" />
                  </svg>
                )}
              </div>

              <h3>{area.title}</h3>
              <h4>{area.subtitle}</h4>
              <p>{area.description}</p>

              <div className="home-area-tags">
                {area.tags.map((tag) => (
                  <span key={tag}>{tag}</span>
                ))}
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="home-process">
        <div className="home-process-label">A PRACTICAL APPROACH</div>
        <div className="home-process-content">
          <h2>
            More than just
            <br />
            <span>training a model.</span>
          </h2>
          <p>
            Every experiment is an opportunity to understand the problem,
            explore the data, test an approach, evaluate the outcome and
            learn what can be improved.
          </p>
          <Link to="/about" className="home-text-link">
            Discover my approach <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </section>
    </main>
  );
}
