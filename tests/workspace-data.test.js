import test from "node:test";
import assert from "node:assert/strict";
import { validateWorkspaceBackup } from "../src/lib/workspace-data.js";

test("accepts a valid empty workspace backup", () => {
  assert.deepEqual(validateWorkspaceBackup({ ideas: [], research: {}, drafts: {} }), { valid: true, error: null });
});

test("rejects non-object backups and missing collections", () => {
  assert.equal(validateWorkspaceBackup(null).valid, false);
  assert.equal(validateWorkspaceBackup({ ideas: [] }).valid, false);
});

test("rejects ideas without IDs or titles", () => {
  assert.equal(validateWorkspaceBackup({ ideas: [{ title: "Missing ID" }], research: {}, drafts: {} }).valid, false);
  assert.equal(validateWorkspaceBackup({ ideas: [{ id: "1", title: "  " }], research: {}, drafts: {} }).valid, false);
});

test("rejects duplicate idea IDs and malformed platform lists", () => {
  assert.equal(validateWorkspaceBackup({ ideas: [{ id: "1", title: "A" }, { id: "1", title: "B" }], research: {}, drafts: {} }).valid, false);
  assert.equal(validateWorkspaceBackup({ ideas: [{ id: "1", title: "A", platforms: "YouTube" }], research: {}, drafts: {} }).valid, false);
});

test("rejects malformed research and draft records", () => {
  assert.equal(validateWorkspaceBackup({ ideas: [], research: { "idea-1": null }, drafts: {} }).valid, false);
  assert.equal(validateWorkspaceBackup({ ideas: [], research: {}, drafts: { "idea-1": { ideaId: "other" } } }).valid, false);
});

test("accepts records with matching IDs", () => {
  assert.equal(validateWorkspaceBackup({
    ideas: [{ id: "idea-1", title: "A", platforms: ["YouTube"] }],
    research: { "idea-1": { ideaId: "idea-1", notes: "Notes" } },
    drafts: { "idea-1": { ideaId: "idea-1", title: "Draft" } },
  }).valid, true);
});

test("validates optional discover entries in backups", () => {
  assert.equal(validateWorkspaceBackup({ ideas: [], research: {}, drafts: {}, discover: [{ id: "d1", title: "Opportunity" }] }).valid, true);
  assert.equal(validateWorkspaceBackup({ ideas: [], research: {}, drafts: {}, discover: [{ id: "d1", title: "A" }, { id: "d1", title: "B" }] }).valid, false);
  assert.equal(validateWorkspaceBackup({ ideas: [], research: {}, drafts: {}, discover: [{ id: "d1", title: "" }] }).valid, false);
  assert.equal(validateWorkspaceBackup({ ideas: [], research: {}, drafts: {}, discover: {} }).valid, false);
});
