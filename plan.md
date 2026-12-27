# Relcast implementation work plan

## Engineering loop

Follow the repository methodology: read all applicable product, architecture, UI and agent guidance; implement the smallest useful vertical slice; type-check and test it; inspect build/runtime behavior; benchmark or inspect regressions where relevant; update docs with evidence. Do not mark work complete based only on source code existing.

## Worktree

- Base checkout: `/home/mfk01/Projects/relcast-base`
- Implementation worktree: `/home/mfk01/Projects/relcast-production`
- Branch: `feat/relcast-production`
- Preserve the original notification POC until production notifications replace it.

## Delivered in this pass

1. Split production workspace into server, web, mobile and shared packages.
2. Implemented PostgreSQL/Drizzle schema, Better Auth email/password, Hono REST/RPC inference and shared Zod contracts.
3. Implemented organization, membership, scoped tags and tag assignments, cascading audience resolution, groups, role grants, communications, recipient snapshots, action responses, monitoring, and device registration APIs.
4. Added transactional outbox-to-notification-job worker.
5. Added shared API client, TanStack Query usage, UI primitives, themes, web workspace pages and mobile sign-in shell.
6. Added Docker Compose PostgreSQL, migrations, env examples and implementation/objective documentation.
7. Captured sign-in screenshots for web and mobile in `artifacts/screenshots/`.

## Verification evidence

- `pnpm check-types`: passed (16 Turbo tasks).
- `pnpm build`: passed (10 build tasks; includes both preserved POC clients/server).
- `pnpm --filter @relcast/server test`: 7 passed, 0 failed.
- PostgreSQL 17 Docker database: started and healthy.
- Drizzle migrations: 2 applied; 22 tables verified.
- Outbox smoke test: pending `communication.published` event transitioned to `processed` and one queued `notification_job` was created; test rows removed.
- HTTP checks: `/health` 200; protected `/api/v1/me` and `/api/v1/organizations` 401 without session; web and mobile dev servers 200.
- Chrome headless DOM checks and screenshots: web sign-in and mobile sign-in captured.

## Remaining objectives

See `docs/OBJECTIVES.md`. The main production blockers are provider dispatch/retries/reminders, RLS and tenant-isolation tests, full tag/role/group moderation screens, public sharing, and native mobile secure session/push flows. Authenticated browser workflows and screenshots are not yet verified.
