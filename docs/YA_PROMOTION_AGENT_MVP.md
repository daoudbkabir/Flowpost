# Youth Academy Promotion Agent — Android MVP

Status: implementation baseline; no integrations or APK are claimed complete by this document.
Repository: https://github.com/daoudbkabir/Flowpost
Branch: feat/ya-promotion-agent-android-mvp

## Product objective

An Android command-centre for Youth Academy (YA) that accepts Bangla/English natural-language instructions, reads YA's existing public Blogger posts, ranks relevant communities, prevents repetitive distribution, and tracks approved sharing actions.

The daily target is **up to 10 successful, eligible shares**, not a forced quota. Stop after 10 successes. If fewer eligible communities or permitted destinations exist, stop early and explain why.

## User-approved operating rules

- Source content: existing YA posts only; do not generate replacement posts.
- Source: https://yaopportunities.blogspot.com/
- Look back over the latest 12 months by default.
- Exclude expired opportunities; re-check deadlines immediately before preparing a share.
- Community quality must be based on recent, observable activity, not member count or public/private status alone.
- Score relevance, recent posts, meaningful comments, reactions/shares where observable, and explicit self-promotion rules.
- Default duplicate cooldown: 14 days for the same YA post + same destination. Different destinations are independent.
- Maintain a durable history of attempts and confirmed successful shares.
- Daily cap: 10 confirmed successes. Never retry a successful destination because a response was ambiguous.
- Do not fabricate engagement metrics. Mark unavailable signals as unknown.
- Require user approval before external publishing, sending messages, or spending money.
- No credential scraping, CAPTCHA bypass, anti-bot evasion, or private endpoint use to bypass platform restrictions.

## Platform integration policy

1. Blogger: read public Atom/RSS feed first. Use Blogger Data API only if it materially improves metadata and authorized credentials are available.
2. Facebook Pages: official Meta Graph API only with approved Page permissions. Facebook Groups API is not available for the intended general group-publishing workflow; use a user-confirmed share-sheet/manual handoff where permitted.
3. Reddit: official OAuth/API only. Respect each community's rules and Reddit's spam policy. Never mass-submit repetitive promotional links. If promotion is not explicitly permitted, do not queue a post.
4. X: official API only. Posting with URLs may incur per-request charges; no paid API call without explicit user approval. Manual handoff is the $0 fallback.
5. LinkedIn: official Posts API only after required member/organization permissions and roles are granted. Otherwise manual handoff.
6. Never use Reverse API Engineer to circumvent authentication, access controls, platform terms, rate limits, or anti-spam safeguards. It is an optional engineering aid for sites the user is authorized to access, not a substitute for platform permission.

## MVP architecture

- Android client: React + Vite wrapped with Capacitor; Android 11+ compatibility target.
- Backend: separate Cloudflare Worker + D1 service for secure OAuth token custody, scheduled processing, dedupe, audit log, and policy checks. Never embed provider secrets in the APK.
- Local persistence: SQLite/Capability-appropriate storage for offline queue and audit cache; secrets stored only in Android Keystore-backed secure storage if any device-side secret is unavoidable.
- Scheduler: Android WorkManager for opportunistic device work; backend cron for reliable daily orchestration. Android background execution is best-effort and must not be described as 24/7 guaranteed.
- AI planner: provider adapter with free-model-only allowlist and a hard no-billing default. Model is for classification, ranking explanations, deadline extraction with verification, and command parsing—not for overriding policy gates.
- Human approval: every external publish action is previewed and requires explicit confirmation in MVP.

## Core workflow

1. Parse command and confirm scope.
2. Fetch and normalize YA public posts from the last 12 months.
3. Extract opportunity type, audience, eligibility, deadline, source URL, and expiry state.
4. Discover candidate communities using allowed public search/API surfaces.
5. Evaluate relevance, observable recent activity, engagement quality, and promotion rules.
6. Apply duplicate/cooldown, expiry, daily-cap, and destination-policy checks.
7. Build a destination-specific preview using the original YA post URL and factual context; do not invent endorsements or engagement.
8. Ask user to approve each external action (or an explicitly bounded batch).
9. Use official API if authorized; otherwise open the native share handoff.
10. Count success only after verifiable confirmation. Persist destination, post ID, timestamp, result, and evidence.
11. Stop at 10 successful shares or when no eligible destinations remain.

## Data entities

- ya_posts: canonical_url, title, published_at, updated_at, content_hash, opportunity_type, deadline, expiry_status, last_verified_at
- communities: platform, external_id, name, url, topic_tags, promotion_policy, last_activity_at, activity_signals_json, quality_score, evidence_url, evidence_checked_at
- share_attempts: post_id, community_id, status, attempted_at, confirmed_at, platform_post_id, evidence, failure_reason
- daily_runs: local_date, target_limit, success_count, state, stop_reason
- connected_accounts: provider, account_id, granted_scopes, token_reference, connected_at, expires_at (never store raw tokens in client logs)
- approvals: action_hash, preview, approved_at, approved_by, revoked_at

## Quality and safety gates

- Promotion permission: explicit allow = eligible; unclear = manual review; prohibited = blocked.
- Activity: prefer evidence from recent posts and substantive discussion; unknown metrics do not receive invented points.
- Deadline: expired = blocked; near deadline = prioritize only if the opportunity remains open on its official page.
- Duplicate: same post + same destination inside 14 days = blocked unless a user explicitly requests an override after seeing the warning.
- Daily limit: 10 successful shares, independent of attempts.
- Retry: bounded, idempotent, and only for safe transient failures. Never duplicate an uncertain submission.
- All automated actions must be auditable and reversible where the platform supports it.

## Acceptance criteria for first usable APK

- Installs and launches on Android 11+.
- Bangla/English natural-language command entry.
- Reads and lists public YA Blogger posts from the previous 12 months.
- Identifies expired/near-deadline opportunities with source evidence.
- Stores durable local history and applies the 14-day post/destination cooldown.
- Daily run cap stops after 10 confirmed successful shares.
- Community scoring shows evidence and unknown fields transparently.
- Share preview and explicit confirmation before any external publish.
- Unsupported or unapproved platforms fall back to native share handoff.
- No paid API/model request can occur by default.
- Build and test APK via reproducible GitHub Actions; do not label a build as tested until a real artifact is installed on an Android device.

## Known constraints

A complete autonomous four-platform group-publishing product cannot be guaranteed in one day: platform permissions, review, API charges, and anti-spam policies are external dependencies. The first release must prioritize a working APK, Blogger ingestion, ranking/history/guardrails, and assisted publishing. Official API publishing is enabled only provider-by-provider after account authorization and policy review.
