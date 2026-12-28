# Relcast objectives and acceptance status

This file consolidates the product goals in `PRODUCT.md`, architecture decisions and acceptance criteria in `TECHNICAL.md`, interface requirements in `ui.md`, and the engineering process in `METHODOLOGY.md`. Status is based on code and checks in this worktree, not on planned work.

Legend: `[x]` implemented in this worktree; `[~]` partial foundation; `[ ]` not implemented or not verified.

## Product foundation

- [x] Multi-organization identity and membership schema.
- [x] Organization creation; owner membership and initial scoped role grant.
- [x] Scoped tags, tag membership, parent-child edges, and descendant audience expansion.
- [x] Separate role definitions and scoped grants; tag membership does not grant permissions.
- [x] Server-side organization membership checks and permission checks for protected operations.
- [x] Group proposal, join policy, approval state and basic moderation endpoints.
- [x] Communication publishing and recipient snapshots constrained to active organization members.
- [x] Acknowledgment, view events, action response persistence and basic poll/form/task/checklist response validation.
- [x] Basic recipient monitoring aggregates for targeted, viewed, acknowledged and pending.
- [x] Device installation registration and deactivation endpoints.
- [x] Durable outbox-to-notification-job worker using transactional row locking.
- [ ] Provider delivery to FCM/APNs/Web Push, per-device delivery receipts and provider error handling.
- [ ] Durable retries, reminder schedules, escalation and resend workflows.
- [ ] Public/restricted read-only sharing links and expiry enforcement.

## Clients and experience

- [x] Separate web and Capacitor mobile apps.
- [x] Shared Hono client, inferred route types, shared Zod contracts and TanStack Query.
- [x] Better Auth email/password sign-in and sign-up on web; sign-in on mobile.
- [x] Shared Button, Card and Input primitives with centralized semantic light/dark tokens.
- [x] Web pages for inbox, tasks, groups, people, activity, settings and communication creation.
- [~] Mobile authentication and shell; feature-specific mobile screens are not yet implemented.
- [ ] Native secure session persistence, device registration integration and push permission/delivery flows.
- [ ] Full tag, role, group moderation and monitoring management screens.
- [ ] End-to-end browser tests for authenticated pages and responsive interactions.

## Architecture and security

- [x] Hono REST API with Hono RPC type inference; request bodies are validated with Zod middleware.
- [x] PostgreSQL + Drizzle schema and repeatable migration files.
- [x] Better Auth schema shared with the Drizzle database.
- [x] Organization-scoped audience resolution and recipient snapshotting.
- [x] PostgreSQL-backed outbox and notification job creation.
- [ ] PostgreSQL row-level security policies and automated cross-tenant penetration tests.
- [ ] Rate limits, abuse controls, audit retention policy and production observability.
- [ ] Email verification and account recovery provider configuration.
- [ ] Production backups, restore rehearsal and deployment configuration.

## Validation evidence

- [x] `pnpm install` completed and `pnpm-lock.yaml` generated.
- [x] `pnpm check-types` passed across the 11 workspace packages (16 Turbo tasks).
- [x] `pnpm build` passed across the production clients, API, packages and preserved POC.
- [x] Server service tests passed: 7/7 (tag expansion and action response validation).
- [x] PostgreSQL 17 Docker service started using `docker-compose.yml`.
- [x] Drizzle generated and applied three migrations; 22 tables exist in the local database.
- [x] Outbox worker smoke test: a published-communication event was marked processed and a queued notification job was created; test rows were removed afterward.
- [x] API health returned HTTP 200; unauthenticated `/api/v1/me` and `/api/v1/organizations` returned HTTP 401.
- [x] Web and mobile dev servers returned HTTP 200; Chrome headless captured sign-in screenshots for both.
- [ ] Full authenticated API workflow, audience/tenant isolation integration suite, and real browser screenshots of authenticated pages.
- [ ] Firebase/APNs/Web Push delivery tests on real devices.

## Required next work before production

1. Complete the notification dispatcher, provider adapters, retry/backoff and reminder scheduling.
2. Add RLS and tenant isolation tests; review every route for organization and scope boundaries.
3. Add full UI for tags, roles, membership approvals, group moderation, communication actions and monitoring.
4. Complete mobile native auth storage and push registration on Android and iOS.
5. Add authenticated browser and API integration tests, then review screenshots at desktop and mobile breakpoints.
6. Configure production email, deployment, secrets, observability, backups and recovery.
