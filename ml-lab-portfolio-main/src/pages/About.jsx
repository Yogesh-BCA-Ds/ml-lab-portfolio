export default function About() {
  return (
    <main className="inner-page about-page">
      <div className="page-heading">
        <span className="eyebrow">BEHIND THE LAB</span>
        <h1>About ML Lab</h1>
        <p>
          A space dedicated to learning, experimenting and
          applying machine learning to practical problems.
        </p>
      </div>

      <section className="about-content">
        <div className="about-panel">
          <span className="eyebrow">THE PURPOSE</span>
          <h2>Learning beyond theory.</h2>
          <p>
            ML Lab is my personal machine learning portfolio.
            It documents my learning journey through practical
            experiments, dataset exploration, model development
            and evaluation.
          </p>
          <p>
            Each project focuses on understanding a problem,
            selecting suitable techniques, evaluating results
            and documenting the complete process.
          </p>
        </div>

        <div className="about-panel">
          <span className="eyebrow">AREAS OF INTEREST</span>
          <h2>What I explore</h2>
          <ul>
            <li>Data analysis and preprocessing</li>
            <li>Regression and classification</li>
            <li>Unsupervised learning and clustering</li>
            <li>Model evaluation and visualization</li>
            <li>Practical machine learning applications</li>
          </ul>
        </div>
      </section>
    </main>
  );
}
