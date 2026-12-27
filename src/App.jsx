import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

import Home from "./pages/Home";
import Projects from "./pages/Projects";
import About from "./pages/About";
import ProjectDetail from "./pages/ProjectDetail";
import "./App.css";
import NotebookViewer from "./pages/NotebookViewer";

function Layout() {
  const [dark, setDark] = useState(true);
  const [performanceLite, setPerformanceLite] = useState(false);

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
      ].filter(Boolean).join(" ")}
    >
      <Navbar dark={dark} setDark={setDark} />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/projects" element={<Projects />} />
        <Route path="/projects/:slug" element={<ProjectDetail />} />
        <Route path="/about" element={<About />} />
        <Route path="*" element={<Home />} />
        <Route path="/projects/:slug/notebook" element={<NotebookViewer />} />
      </Routes>

      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Layout />
    </BrowserRouter>
  );
}
