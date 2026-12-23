const API_VERSION = "/api/v1";

function apiBase(value) {
  const url = String(value || "").trim().replace(/\/+$/, "");
  if (!/^https?:\/\//i.test(url)) throw new Error("Enter a valid Worker URL, including https://.");
  return url;
}

async function request(base, path, { method = "GET", token, body } = {}) {
  const response = await fetch(apiBase(base) + path, {
    method,
    headers: {
      ...(token ? { Authorization: "Bearer " + token } : {}),
      ...(body === undefined ? {} : { "Content-Type": "application/json" }),
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  let payload;
  try { payload = await response.json(); } catch { payload = {}; }
  if (!response.ok) {
    const error = new Error(payload.error || "Cloud workspace request failed (" + response.status + ").");
    error.status = response.status;
    error.currentVersion = payload.currentVersion;
    throw error;
  }
  return payload;
}

export function createCloudWorkspace(apiUrl, data) {
  return request(apiUrl, API_VERSION + "/workspaces", { method: "POST", body: { data } });
}

export function loadCloudWorkspace(apiUrl, workspaceId, token) {
  return request(apiUrl, API_VERSION + "/workspaces/" + encodeURIComponent(workspaceId), { token });
}

export function saveCloudWorkspace(apiUrl, workspaceId, token, data, expectedVersion) {
  return request(apiUrl, API_VERSION + "/workspaces/" + encodeURIComponent(workspaceId), {
    method: "PUT", token, body: { data, expectedVersion },
  });
}

export function rotateCloudWorkspaceToken(apiUrl, workspaceId, token) {
  return request(apiUrl, API_VERSION + "/workspaces/" + encodeURIComponent(workspaceId) + "/rotate-token", { method: "POST", token, body: {} });
}
