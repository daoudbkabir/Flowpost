const isRecord = (value) => value !== null && typeof value === "object" && !Array.isArray(value);

export function validateWorkspaceBackup(backup) {
  if (!isRecord(backup)) return { valid: false, error: "Backup must be a JSON object." };
  if (!Array.isArray(backup.ideas)) return { valid: false, error: "Ideas must be an array." };
  if (!isRecord(backup.research)) return { valid: false, error: "Research data must be an object." };
  if (!isRecord(backup.drafts)) return { valid: false, error: "Draft data must be an object." };

  const ideaIds = new Set();
  for (const idea of backup.ideas) {
    if (!isRecord(idea) || typeof idea.id !== "string" || !idea.id.trim() || typeof idea.title !== "string" || !idea.title.trim()) {
      return { valid: false, error: "Each idea must have a non-empty ID and title." };
    }
    if (ideaIds.has(idea.id)) return { valid: false, error: "Idea IDs must be unique." };
    ideaIds.add(idea.id);
    if (idea.platforms !== undefined && (!Array.isArray(idea.platforms) || idea.platforms.some((item) => typeof item !== "string"))) {
      return { valid: false, error: "Idea platforms must be an array of text values." };
    }
  }

  if (backup.discover !== undefined) {
    if (!Array.isArray(backup.discover)) return { valid: false, error: "Discover entries must be an array." };
    const discoverIds = new Set();
    for (const item of backup.discover) {
      if (!isRecord(item) || typeof item.id !== "string" || !item.id.trim() || typeof item.title !== "string" || !item.title.trim()) {
        return { valid: false, error: "Each discover entry must have a non-empty ID and title." };
      }
      if (discoverIds.has(item.id)) return { valid: false, error: "Discover entry IDs must be unique." };
      discoverIds.add(item.id);
    }
  }

  for (const [id, record] of Object.entries(backup.research)) {
    if (!isRecord(record) || (record.ideaId !== undefined && record.ideaId !== id)) {
      return { valid: false, error: "Research records must be objects keyed by their idea ID." };
    }
  }
  for (const [id, draft] of Object.entries(backup.drafts)) {
    if (!isRecord(draft) || (draft.ideaId !== undefined && draft.ideaId !== id)) {
      return { valid: false, error: "Draft records must be objects keyed by their idea ID." };
    }
  }
  return { valid: true, error: null };
}
