
import { NavLink } from "react-router-dom";

export default function Navbar({ dark, setDark }) {
  return (
    <header className="navbar">
      <NavLink to="/" className="brand">
        <span className="brand-mark">ML</span>
        <span>ML Lab</span>
      </NavLink>

      <nav className="nav-links">
        <NavLink to="/" end>Home</NavLink>
        <NavLink to="/projects">Projects</NavLink>
        <NavLink to="/ai-summary">AI Summary</NavLink>
        <NavLink to="/about">About</NavLink>
        <NavLink to="/admin/login">Admin</NavLink>
        <a href="mailto:yogeshwanocoder@gmail.com">Contact</a>
      </nav>

      <div className="nav-actions">
        <button
          className="theme-toggle"
          onClick={() => setDark(!dark)}
          aria-label="Toggle theme"
        >
          {dark ? "Light" : "Dark"}
        </button>

        <a
          className="github-icon"
          href="https://github.com/Yogesh-BCA-Ds"
          target="_blank"
          rel="noreferrer"
          aria-label="GitHub"
        >
          <svg viewBox="0 0 24 24" width="22" height="22"
            fill="currentColor">
            <path d="M12 .8a11.2 11.2 0 0 0-3.54 21.83c.56.1.76-.24.76-.54v-2.1c-3.1.67-3.76-1.32-3.76-1.32-.51-1.3-1.25-1.65-1.25-1.65-1.02-.7.08-.69.08-.69 1.13.08 1.73 1.16 1.73 1.16 1 .1.76 2.04 3.02 1.58.1-.72.4-1.22.69-1.5-2.48-.28-5.09-1.24-5.09-5.53 0-1.22.43-2.22 1.16-3-.12-.29-.5-1.42.11-2.96 0 0 .95-.3 3.08 1.15a10.7 10.7 0 0 1 5.6 0c2.14-1.45 3.08-1.15 3.08-1.15.62 1.54.23 2.67.12 2.96.72.78 1.15 1.78 1.15 3 0 4.3-2.62 5.25-5.11 5.52.4.35.75 1.03.75 2.08v3.08c0 .3.2.65.77.54A11.2 11.2 0 0 0 12 .8Z"/>
          </svg>
        </a>
      </div>
    </header>
  );
}
