import { projects as initialProjects } from "./projects";

const STORAGE_KEY = "ml_lab_admin_projects_v1";

export function getAllProjects() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (saved) {
      const parsed = JSON.parse(saved);

      if (Array.isArray(parsed)) {
        return parsed;
      }
    }
  } catch (error) {
    console.error("Unable to load saved projects:", error);
  }

  return initialProjects;
}

export function getPublishedProjects() {
  return getAllProjects().filter(
    (project) => project.status === "Published"
  );
}
