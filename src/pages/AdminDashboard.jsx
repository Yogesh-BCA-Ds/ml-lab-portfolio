import { useNavigate } from "react-router-dom";
import { useAdminAuth } from "../context/AdminAuthContext";

export default function AdminDashboard() {
  const { user, logout } = useAdminAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate("/admin/login", { replace: true });
  }

  return (
    <main className="admin-dashboard-placeholder">
      <div className="admin-dashboard-top">
        <div>
          <p className="admin-login-eyebrow">ML LAB CONTROL PANEL</p>
          <h1>Admin Dashboard</h1>
          <p>
            Welcome, {user?.username || "Administrator"}.
          </p>
        </div>

        <button
          className="admin-logout-button"
          onClick={handleLogout}
        >
          Log out
        </button>
      </div>

      <section className="admin-coming-soon">
        <div className="admin-login-icon">✦</div>
        <h2>Your workspace is ready for the next step.</h2>
        <p>
          In Step 6, we'll add project management, create-project
          forms, editing, publishing and deletion controls here.
        </p>
      </section>
    </main>
  );
}
