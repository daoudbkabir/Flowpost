import test from "node:test";
import assert from "node:assert/strict";
import { webcrypto } from "node:crypto";
import worker from "../src/index.js";

if (!globalThis.crypto) globalThis.crypto = webcrypto;

class MemoryD1 {
  constructor() { this.rows = new Map(); }
  prepare(sql) {
    let values = [];
    const statement = {
      bind: (...args) => { values = args; return statement; },
      run: async () => {
        if (sql.startsWith("INSERT INTO workspaces")) {
          const [id, hash, data, created, updated] = values;
          this.rows.set(id, { id, access_token_hash: hash, data_json: data, version: 1, created_at: created, updated_at: updated });
          return { meta: { changes: 1 } };
        }
        if (sql.startsWith("UPDATE workspaces SET access_token_hash")) {
          const [hash, updated, id] = values;
          const row = this.rows.get(id);
          if (!row) return { meta: { changes: 0 } };
          row.access_token_hash = hash; row.updated_at = updated;
          return { meta: { changes: 1 } };
        }
        if (sql.startsWith("UPDATE workspaces SET data_json")) {
          const [data, updated, id, version] = values;
          const row = this.rows.get(id);
          if (!row || row.version !== version) return { meta: { changes: 0 } };
          row.data_json = data; row.version += 1; row.updated_at = updated;
          return { meta: { changes: 1 } };
        }
        throw new Error("Unexpected SQL: " + sql);
      },
      first: async () => { const row = this.rows.get(values[0]); return row ? { ...row } : null; },
    };
    return statement;
  }
}

const env = () => ({ DB: new MemoryD1(), ALLOWED_ORIGINS: "https://flowpost.example,http://localhost:5173" });
const request = (path, method = "GET", body, token, origin = "https://flowpost.example") => new Request("https://api.example" + path, {
  method, headers: { ...(body === undefined ? {} : { "content-type": "application/json" }), ...(token ? { authorization: "Bearer " + token } : {}), ...(origin ? { origin } : {}) },
  ...(body === undefined ? {} : { body: JSON.stringify(body) }),
});
const call = async (req, bindings) => {
  const response = await worker.fetch(req, bindings);
  return { response, body: await response.json() };
};

test("health endpoint responds without a database binding", async () => {
  const { response, body } = await call(request("/api/health", "GET", undefined, undefined, null), {});
  assert.equal(response.status, 200);
  assert.equal(body.ok, true);
});

test("creates a workspace and never returns the stored token hash", async () => {
  const bindings = env();
  const { response, body } = await call(request("/api/v1/workspaces", "POST", {}), bindings);
  assert.equal(response.status, 201);
  assert.match(body.token, /^[a-f0-9]{64}$/);
  assert.notEqual(bindings.DB.rows.get(body.id).access_token_hash, body.token);
});

test("requires valid bearer credentials to read workspace data", async () => {
  const bindings = env();
  const created = (await call(request("/api/v1/workspaces", "POST", {}), bindings)).body;
  assert.equal((await call(request("/api/v1/workspaces/" + created.id), bindings)).response.status, 401);
  const read = await call(request("/api/v1/workspaces/" + created.id, "GET", undefined, created.token), bindings);
  assert.equal(read.response.status, 200);
  assert.deepEqual(read.body.data, { ideas: [], research: {}, drafts: {}, discover: [] });
});

test("updates workspace data with optimistic version checks", async () => {
  const bindings = env();
  const created = (await call(request("/api/v1/workspaces", "POST", {}), bindings)).body;
  const data = { ideas: [{ id: "idea-1", title: "Phase 2" }], research: {}, drafts: {}, discover: [] };
  const saved = await call(request("/api/v1/workspaces/" + created.id, "PUT", { data, expectedVersion: 1 }, created.token), bindings);
  assert.equal(saved.response.status, 200);
  assert.equal(saved.body.version, 2);
  const conflict = await call(request("/api/v1/workspaces/" + created.id, "PUT", { data, expectedVersion: 1 }, created.token), bindings);
  assert.equal(conflict.response.status, 409);
});

test("rejects invalid workspace payloads", async () => {
  const bindings = env();
  const invalid = await call(request("/api/v1/workspaces", "POST", { data: { ideas: "bad", research: {}, drafts: {} } }), bindings);
  assert.equal(invalid.response.status, 422);
});

test("rotates workspace token and invalidates the old token", async () => {
  const bindings = env();
  const created = (await call(request("/api/v1/workspaces", "POST", {}), bindings)).body;
  const rotated = await call(request("/api/v1/workspaces/" + created.id + "/rotate-token", "POST", {}, created.token), bindings);
  assert.equal(rotated.response.status, 200);
  assert.notEqual(rotated.body.token, created.token);
  assert.equal((await call(request("/api/v1/workspaces/" + created.id, "GET", undefined, created.token), bindings)).response.status, 401);
  assert.equal((await call(request("/api/v1/workspaces/" + created.id, "GET", undefined, rotated.body.token), bindings)).response.status, 200);
});

test("rejects disallowed origins", async () => {
  const { response } = await call(request("/api/health", "GET", undefined, undefined, "https://evil.example"), env());
  assert.equal(response.status, 403);
});
