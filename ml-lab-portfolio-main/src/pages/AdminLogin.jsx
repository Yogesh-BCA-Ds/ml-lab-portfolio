import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAdminAuth } from "../context/AdminAuthContext";

export default function AdminLogin() {
  const { user, loading, login } = useAdminAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  if (loading) {
    return <div className="admin-loading">Loading...</div>;
  }

  if (user) {
    return <Navigate to="/admin" replace />;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (!username.trim() || !password) {
      setError("Please enter both username and password.");
      return;
    }

    setSubmitting(true);

    const result = await login(username.trim(), password);

    setSubmitting(false);

    if (result.success) {
      navigate("/admin", { replace: true });
    } else {
      setError(result.message);
    }
  }

  return (
    <main className="admin-login-page">
      <div className="admin-login-glow admin-glow-one" />
      <div className="admin-login-glow admin-glow-two" />

      <section className="admin-login-card">
        <Link to="/" className="admin-login-brand">
          <span className="brand-mark">ML</span>
          <span>ML Lab</span>
        </Link>

        <div className="admin-login-icon">⌘</div>

        <p className="admin-login-eyebrow">PRIVATE ACCESS</p>

        <h1>Admin Login</h1>

        <p className="admin-login-description">
          Sign in to manage your machine learning projects and
          portfolio content.
        </p>

        <form onSubmit={handleSubmit} className="admin-login-form">
          <label htmlFor="admin-username">Username</label>

          <input
            id="admin-username"
            type="text"
            autoComplete="username"
            placeholder="Enter admin username"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            required
          />

          <label htmlFor="admin-password">Password</label>

          <div className="admin-password-field">
            <input
              id="admin-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Enter your password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />

            <button
              type="button"
              className="password-visibility"
              onClick={() => setShowPassword((current) => !current)}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>

          {error && (
            <div className="admin-login-error" role="alert">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="admin-login-submit"
            disabled={submitting}
          >
            {submitting ? "Signing in..." : "Sign in to dashboard"}
            {!submitting && <span>→</span>}
          </button>
        </form>

        <div className="admin-login-security">
          <span>◆</span>
          Private administrator area
        </div>

        <Link to="/" className="admin-back-link">
          ← Back to public portfolio
        </Link>
      </section>
    </main>
  );
}
