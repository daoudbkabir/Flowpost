import test from "node:test";
import assert from "node:assert/strict";
import { createCloudWorkspace, loadCloudWorkspace, saveCloudWorkspace, rotateCloudWorkspaceToken } from "../src/lib/cloud-workspace.js";

const originalFetch = globalThis.fetch;
const response = (status, body) => ({ ok: status >= 200 && status < 300, status, json: async () => body });

test.afterEach(() => { globalThis.fetch = originalFetch; });

test("creates cloud workspace with validated Worker URL", async () => {
  let called;
  globalThis.fetch = async (url, options) => { called = { url, options }; return response(201, { id: "workspace-id", token: "secret", version: 1 }); };
  const result = await createCloudWorkspace("https://worker.example/", { ideas: [], research: {}, drafts: {} });
  assert.equal(called.url, "https://worker.example/api/v1/workspaces");
  assert.equal(called.options.method, "POST");
  assert.equal(result.id, "workspace-id");
});

test("loads workspace with bearer token", async () => {
  let options;
  globalThis.fetch = async (_url, init) => { options = init; return response(200, { data: { ideas: [] }, version: 1 }); };
  await loadCloudWorkspace("https://worker.example", "abc", "secret");
  assert.equal(options.headers.Authorization, "Bearer secret");
});

test("saves workspace with optimistic version", async () => {
  let options;
  globalThis.fetch = async (_url, init) => { options = init; return response(200, { version: 2 }); };
  await saveCloudWorkspace("https://worker.example", "abc", "secret", { ideas: [] }, 1);
  assert.equal(options.method, "PUT");
  assert.deepEqual(JSON.parse(options.body), { data: { ideas: [] }, expectedVersion: 1 });
});

test("surfaces version conflicts with current version", async () => {
  globalThis.fetch = async () => response(409, { error: "Conflict", currentVersion: 4 });
  await assert.rejects(() => saveCloudWorkspace("https://worker.example", "abc", "secret", { ideas: [] }, 2), (error) => error.status === 409 && error.currentVersion === 4);
});

test("rotates access token", async () => {
  let called;
  globalThis.fetch = async (url, init) => { called = { url, init }; return response(200, { token: "next" }); };
  const result = await rotateCloudWorkspaceToken("https://worker.example", "abc", "old");
  assert.equal(called.init.method, "POST");
  assert.equal(result.token, "next");
});

test("rejects invalid Worker URL without making a request", async () => {
  globalThis.fetch = async () => { throw new Error("fetch should not run"); };
  await assert.rejects(() => loadCloudWorkspace("not-a-url", "abc", "secret"), /valid Worker URL/);
});
