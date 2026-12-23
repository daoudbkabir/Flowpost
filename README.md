# FlowPost

FlowPost is a browser-based creator workspace connecting discovery, ideas, research, content creation, review, and performance tracking.

## Phase 1 — Functional foundation

- Dashboard, Discover, Ideas, Research, Create, Publish review queue, Analytics, and Settings.
- Local workspace persistence and validated JSON backup/restore.
- Unit tests, Chromium E2E, production build, and dependency audit in GitHub Actions.

## Phase 2 — Cloud workspace foundation (in progress)

The Phase 2 feature branch adds an optional Cloudflare Worker + D1 workspace API:

- Private workspace creation with a cryptographically random bearer token.
- Only the SHA-256 token hash is stored in D1.
- Authenticated load/save and token rotation.
- Optimistic version checks to prevent silent overwrite conflicts.
- Payload validation, 1 MiB request limit, and allowlisted CORS origins.
- Manual cloud actions in Settings; no automatic upload or external publishing.

### Worker setup

See [worker/README.md](worker/README.md) for configuration and API details. A Cloudflare D1 database and Worker deployment are not created automatically by a Git commit. Replace the placeholder database UUID and configure real allowed origins before deployment.

### Phase 2 verification

```bash
npm ci
npm run verify
npm run test:worker
npm run verify:phase2
```

## Local development

Requirements: Node.js 22.12+ (or Node.js 20.19+) and npm.

```bash
npm ci
npm run dev
```

## Data, security, and product boundaries

- Local workspace data remains in browser localStorage.
- Cloud sync is opt-in and manual in this milestone. The browser stores the workspace bearer token in localStorage, so use only on a trusted device.
- The bearer-token model is a personal MVP, not full user authentication or a public multi-tenant SaaS identity system.
- No email/password login, password recovery, teams, roles, OAuth social connections, live publishing, scheduler, or live platform analytics are implemented.
- Keep a current JSON backup before changing devices or clearing browser data.
- Never commit real tokens, credentials, or database secrets.

## Deployment

GitHub Pages deployment remains configured for `main`. Neither Phase 1 nor Phase 2 feature branches are deployed automatically. Main merge and production deployment remain separate decisions.
