import { useEffect, useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  useLocation,
} from "react-router-dom";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ProtectedAdminRoute from "./components/ProtectedAdminRoute";

import { AdminAuthProvider } from "./context/AdminAuthContext";

import Home from "./pages/Home";
import Projects from "./pages/Projects";
import About from "./pages/About";
import ProjectDetail from "./pages/ProjectDetail";
import AISummary from "./pages/AISummary";
import NotebookViewer from "./pages/NotebookViewer";
import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";

import "./App.css";

function Layout() {
  const [dark, setDark] = useState(true);
  const [performanceLite, setPerformanceLite] = useState(false);
  const location = useLocation();

  const isAdminArea = location.pathname.startsWith("/admin");

  useEffect(() => {
    const getPerformanceMode = () => {
      const memory = navigator.deviceMemory;
      const cores = navigator.hardwareConcurrency;

      const connection =
        navigator.connection ||
        navigator.mozConnection ||
        navigator.webkitConnection;

      return (
        (typeof memory === "number" && memory <= 2) ||
        (typeof cores === "number" && cores <= 2) ||
        connection?.saveData === true
      );
    };

    const updatePerformance = () => {
      setPerformanceLite(getPerformanceMode());
    };

    updatePerformance();

    const connection =
      navigator.connection ||
      navigator.mozConnection ||
      navigator.webkitConnection;

    connection?.addEventListener?.("change", updatePerformance);

    return () => {
      connection?.removeEventListener?.("change", updatePerformance);
    };
  }, []);

  return (
    <div
      className={[
        "app",
        dark ? "dark" : "light",
        performanceLite ? "performance-lite" : "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {!isAdminArea && (
        <Navbar dark={dark} setDark={setDark} />
      )}

      <Routes>
        {/* Public website */}
        <Route path="/" element={<Home />} />
        <Route path="/projects" element={<Projects />} />
        <Route path="/ai-summary" element={<AISummary />} />
        <Route path="/projects/:slug" element={<ProjectDetail />} />
        <Route
          path="/projects/:slug/notebook"
          element={<NotebookViewer />}
        />
        <Route path="/about" element={<About />} />

        {/* Private admin area */}
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin/preview" element={<ProtectedAdminRoute>
                                              <AdminDashboard />
                                              </ProtectedAdminRoute>} />
        <Route
          path="/admin"
          element={
            <ProtectedAdminRoute>
              <AdminDashboard />
            </ProtectedAdminRoute>
          }
        />

        <Route path="*" element={<Home />} />
      </Routes>

      {!isAdminArea && <Footer />}
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AdminAuthProvider>
        <Layout />
      </AdminAuthProvider>
    </BrowserRouter>
  );
}
