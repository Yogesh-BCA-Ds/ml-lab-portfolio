import { getPublicProjects } from "../api/projects";

// Public project data now comes from Flask instead of browser localStorage.
export async function getPublishedProjects() {
  return getPublicProjects();
}
