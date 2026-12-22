# FlowPost

FlowPost is a browser-based workspace for organizing social content from discovery through draft preparation, review, and manual performance tracking.

## Current foundation

- **Dashboard:** workspace overview, activity, and next actions.
- **Discover:** capture and filter opportunities and content ideas.
- **Ideas:** create, edit, categorize, and organize ideas.
- **Research:** keep research notes associated with an idea.
- **Create:** prepare hooks, briefs, titles, and draft scripts.
- **Publish:** review a local queue and manually record published items. No social network publishing occurs.
- **Analytics:** manually record views, engagements, and follower changes. These are not live platform analytics.
- **Settings:** export and restore validated workspace backups.

## Local development

Requirements: Node.js 22.12+ (or Node.js 20.19+) and npm.

```bash
npm ci
npm run dev
```

## Verification

```bash
npm test
npm run build
npm run verify
```

GitHub Actions also audits dependencies and runs a Chromium browser smoke test against the production preview.

## Data and security boundaries

- Workspace records are stored in the current browser's localStorage. They are not synced to a server or shared across devices.
- Export a workspace backup from Settings before clearing browser data.
- Imported backups are validated before they are restored.
- OAuth connections, live publishing, scheduling, remote collaboration, and live analytics are not implemented in this foundation.
- Do not place passwords, access tokens, or other secrets in workspace notes.

## Deployment

The existing GitHub Pages deployment workflow is configured for the repository's `main` branch. This foundation branch is not deployed automatically. Review and merge decisions remain separate from feature-branch development.
