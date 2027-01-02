
import { Link } from "react-router-dom";
import "./HomeAIChat.css";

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
              <span className="home-chat-section-label">AI PROJECT SUMMARY</span>
              <span>ML LAB</span>
            </div>

            <div className="home-visual-art home-chat-art">
              <div className="home-chat-orbit home-chat-orbit-one" />
              <div className="home-chat-orbit home-chat-orbit-two" />

              <div className="home-chat-window">
                <div className="home-chat-heading">
                  <div className="home-chat-avatar" aria-hidden="true">
                    <span>✳</span>
                  </div>
                  <div className="home-chat-identity">
                    <strong>ML Lab Intelligence</strong>
                    <span><i /> AI ASSISTANT</span>
                  </div>
                  <span className="home-chat-menu" aria-hidden="true">···</span>
                </div>

                <div className="home-chat-messages" aria-label="Example AI conversation">
                  <div className="home-chat-message home-chat-user">
                    What does this ML project solve?
                  </div>
                  <div className="home-chat-answer-row">
                    <div className="home-chat-mini-avatar" aria-hidden="true">✳</div>
                    <div className="home-chat-message home-chat-answer">
                      <span className="home-chat-answer-label">PROJECT INSIGHT</span>
                      Explore the problem, understand the approach, and discover what the model learned.
                    </div>
                  </div>
                  <div className="home-chat-typing" aria-label="AI preview">
                    <span /> <span /> <span />
                    <small>Ready to analyse your project</small>
                  </div>
                </div>
              </div>

              <div className="home-visual-label">
                <span>ASK · ANALYSE · UNDERSTAND</span>
                <span>INTELLIGENCE / 001</span>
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
