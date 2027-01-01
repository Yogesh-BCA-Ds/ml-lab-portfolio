const API_BASE = "/api";

async function apiRequest(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    credentials: "same-origin",
    ...options,
    headers: {
      Accept: "application/json",
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...(options.headers || {}),
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || `Request failed (${response.status}).`);
  }

  return data;
}

export async function getAdminProjects() {
  const data = await apiRequest("/admin/projects");
  return Array.isArray(data.projects) ? data.projects : [];
}

export async function getPublicProjects() {
  const data = await apiRequest("/projects");
  return Array.isArray(data.projects) ? data.projects : [];
}

export function createProject(project) {
  return apiRequest("/admin/projects", {
    method: "POST",
    body: JSON.stringify(project),
  });
}

export function updateProject(slug, project) {
  return apiRequest(`/admin/projects/${encodeURIComponent(slug)}`, {
    method: "PUT",
    body: JSON.stringify(project),
  });
}

export function removeProject(slug) {
  return apiRequest(`/admin/projects/${encodeURIComponent(slug)}`, {
    method: "DELETE",
  });
}


export async function uploadProjectFiles(slug, notebookFile, visualizationFiles = []) {
  const formData = new FormData();
  if (notebookFile) formData.append("notebook", notebookFile);
  visualizationFiles.forEach((file) => formData.append("visualizations", file));
  formData.append(
    "visualization_captions",
    JSON.stringify(visualizationFiles.map((file) =>
      file.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ")
    ))
  );

  const response = await fetch(`${API_BASE}/admin/projects/${encodeURIComponent(slug)}/uploads`, {
    method: "POST",
    credentials: "same-origin",
    headers: { Accept: "application/json" },
    body: formData,
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || `Upload failed (${response.status}).`);
  return data;
}

export function generateProjectSummary(slug) {
  return apiRequest("/ai/summary", {
    method: "POST",
    body: JSON.stringify({ slug }),
  });
}
