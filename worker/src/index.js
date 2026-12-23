const MAX_PAYLOAD_BYTES = 1024 * 1024;

function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...headers },
  });
}

function allowedOrigin(request, env) {
  const origin = request.headers.get("Origin");
  const allowed = String(env.ALLOWED_ORIGINS || "").split(",").map((v) => v.trim()).filter(Boolean);
  return origin && allowed.includes(origin) ? origin : null;
}

function corsHeaders(request, env) {
  const origin = allowedOrigin(request, env);
  return origin ? {
    "access-control-allow-origin": origin,
    "access-control-allow-methods": "GET,POST,PUT,OPTIONS",
    "access-control-allow-headers": "authorization,content-type",
    "access-control-max-age": "600",
    "vary": "Origin",
  } : {};
}

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function validateWorkspace(data) {
  if (!isRecord(data)) return "Workspace data must be an object.";
  if (!Array.isArray(data.ideas)) return "Ideas must be an array.";
  if (!isRecord(data.research)) return "Research data must be an object.";
  if (!isRecord(data.drafts)) return "Draft data must be an object.";
  if (data.discover !== undefined && !Array.isArray(data.discover)) return "Discover entries must be an array.";
  const checkItems = (items, label) => {
    const ids = new Set();
    for (const item of items) {
      if (!isRecord(item) || typeof item.id !== "string" || !item.id.trim() || typeof item.title !== "string" || !item.title.trim()) {
        return label + " entries must have a non-empty ID and title.";
      }
      if (ids.has(item.id)) return label + " IDs must be unique.";
      ids.add(item.id);
    }
    return null;
  };
  const ideaError = checkItems(data.ideas, "Idea");
  if (ideaError) return ideaError;
  if (data.discover) {
    const discoverError = checkItems(data.discover, "Discover");
    if (discoverError) return discoverError;
  }
  for (const [id, record] of Object.entries(data.research)) {
    if (!isRecord(record) || (record.ideaId !== undefined && record.ideaId !== id)) return "Research records must be objects keyed by their idea ID.";
  }
  for (const [id, record] of Object.entries(data.drafts)) {
    if (!isRecord(record) || (record.ideaId !== undefined && record.ideaId !== id)) return "Draft records must be objects keyed by their idea ID.";
  }
  return null;
}

async function sha256(value) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

function newToken() {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return [...bytes].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

function emptyWorkspace() {
  return { ideas: [], research: {}, drafts: {}, discover: [] };
}

function bearer(request) {
  const value = request.headers.get("Authorization") || "";
  return value.startsWith("Bearer ") ? value.slice(7).trim() : "";
}

async function readBody(request) {
  const declared = Number(request.headers.get("content-length") || 0);
  if (declared > MAX_PAYLOAD_BYTES) throw new Error("Payload exceeds the 1 MiB limit.");
  const text = await request.text();
  if (new TextEncoder().encode(text).byteLength > MAX_PAYLOAD_BYTES) throw new Error("Payload exceeds the 1 MiB limit.");
  try { return JSON.parse(text); } catch { throw new Error("Request body must be valid JSON."); }
}

async function handle(request, env) {
  const url = new URL(request.url);
  if (request.method === "GET" && url.pathname === "/api/health") return json({ ok: true, service: "flowpost-api", timestamp: new Date().toISOString() });
  if (!env.DB) return json({ error: "Database binding is not configured." }, 503);

  if (request.method === "POST" && url.pathname === "/api/v1/workspaces") {
    let body;
    try { body = await readBody(request); } catch (error) { return json({ error: error.message }, 400); }
    const data = body?.data ?? emptyWorkspace();
    const validationError = validateWorkspace(data);
    if (validationError) return json({ error: validationError }, 422);
    const token = newToken();
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    await env.DB.prepare("INSERT INTO workspaces (id, access_token_hash, data_json, version, created_at, updated_at) VALUES (?, ?, ?, 1, ?, ?)")
      .bind(id, await sha256(token), JSON.stringify(data), now, now).run();
    return json({ id, token, version: 1, createdAt: now }, 201);
  }

  const match = url.pathname.match(/^\/api\/v1\/workspaces\/([0-9a-f-]{36})(?:\/(rotate-token))?$/i);
  if (!match) return json({ error: "Not found." }, 404);
  const [, id, action] = match;
  const token = bearer(request);
  if (!token) return json({ error: "A bearer token is required." }, 401);
  const row = await env.DB.prepare("SELECT id, access_token_hash, data_json, version, created_at, updated_at FROM workspaces WHERE id = ?")
    .bind(id).first();
  if (!row || await sha256(token) !== row.access_token_hash) return json({ error: "Invalid workspace credentials." }, 401);

  if (action === "rotate-token" && request.method === "POST") {
    const nextToken = newToken();
    const now = new Date().toISOString();
    await env.DB.prepare("UPDATE workspaces SET access_token_hash = ?, updated_at = ? WHERE id = ?")
      .bind(await sha256(nextToken), now, id).run();
    return json({ id, token: nextToken, rotatedAt: now });
  }

  if (!action && request.method === "GET") {
    let data;
    try { data = JSON.parse(row.data_json); } catch { return json({ error: "Stored workspace data is invalid." }, 500); }
    return json({ id, data, version: row.version, createdAt: row.created_at, updatedAt: row.updated_at });
  }

  if (!action && request.method === "PUT") {
    let body;
    try { body = await readBody(request); } catch (error) { return json({ error: error.message }, 400); }
    const validationError = validateWorkspace(body?.data);
    if (validationError) return json({ error: validationError }, 422);
    if (!Number.isInteger(body.expectedVersion)) return json({ error: "expectedVersion must be an integer." }, 400);
    if (body.expectedVersion !== row.version) return json({ error: "Workspace version conflict. Reload before saving.", currentVersion: row.version }, 409);
    const now = new Date().toISOString();
    const result = await env.DB.prepare("UPDATE workspaces SET data_json = ?, version = version + 1, updated_at = ? WHERE id = ? AND version = ?")
      .bind(JSON.stringify(body.data), now, id, body.expectedVersion).run();
    if (!result.meta?.changes) return json({ error: "Workspace version conflict. Reload before saving." }, 409);
    return json({ id, version: row.version + 1, updatedAt: now });
  }

  return json({ error: "Method not allowed." }, 405, { allow: "GET,PUT,POST" });
}

export default {
  async fetch(request, env) {
    const headers = corsHeaders(request, env);
    if (request.method === "OPTIONS") {
      if (!allowedOrigin(request, env)) return new Response(null, { status: 403 });
      return new Response(null, { status: 204, headers });
    }
    const origin = request.headers.get("Origin");
    if (origin && !allowedOrigin(request, env)) return json({ error: "Origin not allowed." }, 403);
    try {
      const response = await handle(request, env);
      const merged = new Headers(response.headers);
      for (const [key, value] of Object.entries(headers)) merged.set(key, value);
      return new Response(response.body, { status: response.status, headers: merged });
    } catch {
      return json({ error: "Internal server error." }, 500, headers);
    }
  },
};
