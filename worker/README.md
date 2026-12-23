# FlowPost Cloud Workspace API

Phase 2's first backend milestone uses Cloudflare Workers + D1. It adds an authenticated, versioned cloud workspace API while keeping local browser storage and manual backup export available.

## Security model

- Creating a workspace returns a random 256-bit bearer token once.
- D1 stores only the SHA-256 hash of that token, never the raw token.
- Every read, update, and token rotation requires the bearer token.
- Updates use optimistic version checks and return HTTP 409 on conflicts.
- The browser stores the token locally. Treat it like a password; anyone holding it can access that workspace.
- This is a private-link/workspace-token MVP, not a full account system. Email login, password reset, team roles, and account recovery are not included.
- API CORS is restricted to the origins listed in `ALLOWED_ORIGINS`.

## Configure

1. Create a Cloudflare D1 database named `flowpost`.
2. Copy its database UUID into `database_id` in `wrangler.toml`.
3. Add the actual FlowPost website origin to `ALLOWED_ORIGINS` (origin only, no path). Keep localhost origins for development.
4. From the `worker` directory, apply the schema and deploy:
   ```bash
   npx wrangler d1 migrations apply flowpost --remote
   npx wrangler deploy
   ```
5. Set `VITE_FLOWPOST_API_URL` to the deployed Worker URL when building the frontend.

No Cloudflare account, database, or deployment is created by this repository change. The Worker can be tested locally after the D1 binding is configured.

## API

- `GET /api/health` — health check.
- `POST /api/v1/workspaces` — create a workspace; optional `data` is validated. Returns `id`, one-time `token`, and `version`.
- `GET /api/v1/workspaces/:id` — read the full workspace with bearer token.
- `PUT /api/v1/workspaces/:id` — save validated workspace data with `expectedVersion`.
- `POST /api/v1/workspaces/:id/rotate-token` — replace the bearer token; old token stops working.

Workspace payloads use the existing FlowPost backup structure: `ideas`, `research`, `drafts`, and optional `discover`.

## Limits and next hardening

The API rejects payloads over 1 MiB. Public workspace creation still needs edge-level abuse controls before broad public launch. The token model is suitable for a controlled personal MVP, not a public multi-tenant SaaS launch without further protections.
