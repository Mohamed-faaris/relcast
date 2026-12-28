# Production implementation status

## Implemented foundation

The production workspace is split into `apps/server`, `apps/client-web`, `apps/client-mobile`, and shared packages. The original notification POC remains in `apps/server-poc` and `apps/client-poc`.

- **API:** Hono REST routes with `AppType` exported for Hono RPC inference. Route composition is chained and JSON request bodies use `@hono/zod-validator` with shared Zod contracts.
- **Authentication:** Better Auth email/password with the Drizzle PostgreSQL adapter. Web supports sign-in/sign-up; mobile has a first-pass sign-in form. Email verification is disabled for local development and must be revisited before public rollout.
- **Database:** Drizzle/PostgreSQL tables for auth, organizations, memberships, scoped tags and tag membership, tag edges, groups and membership, roles/grants, communications and recipient snapshots, actions/responses, device installations, notification jobs/deliveries, events and an outbox.
- **Authorization:** organization membership is checked independently from role grants. Publishing, tag administration, group moderation, membership administration, role management and monitoring require scoped permissions. Tag membership never grants permissions. Role grants may be organization-, tag- or group-scoped.
- **Audience:** explicit users and tag members are resolved into a membership-filtered recipient snapshot at publish time. Parent tags include descendants; excluded tags are expanded too. Tags outside the organization are ignored.
- **Groups and roles:** group proposals begin pending approval; open/approval/invitation join policies are enforced. Basic group activation and membership approval endpoints exist. Role creation and grants are API-backed.
- **Communications:** announcements, recipient snapshots, acknowledgment/view events, action responses and monitoring aggregates are API-backed. Poll, form, task, checklist and acknowledgment response values receive basic server validation.
- **Notifications:** publishing creates durable outbox records. A worker claims pending outbox rows with `FOR UPDATE SKIP LOCKED` and creates durable queued notification jobs transactionally. A local smoke test verified event processing and job creation.
- **Devices:** authenticated device registration and deactivation endpoints persist installation metadata and push tokens.
- **Clients:** web and mobile share the Hono client package and TanStack Query. The web workspace has inbox, tasks, groups, people, activity, settings and communication-creation screens. Mobile has a sign-in screen and navigation shell.
- **UI:** shared Button, Card and Input primitives plus semantic light/dark CSS variables live in `packages/ui`.

## Current limitations

This is a production foundation and first usable slice, not a completed production service.

1. Notification jobs are persisted, but a provider dispatcher is not implemented. There is no production FCM/APNs/Web Push send path, delivery-attempt worker, retry/backoff, reminder scheduler, escalation or resend API.
2. Device tokens can be registered, but provider delivery and platform receipt/open callbacks are not wired into the production app.
3. Group and tag moderation endpoints exist, but the web UI does not yet expose all membership approvals, tag management, role management and moderation workflows.
4. Poll/form/task/checklist actions are stored and response values are validated at a basic level. Rich field definitions, per-action reporting, editing/versioning and response exports remain incomplete.
5. Public/restricted read-only sharing links and expiry/access enforcement are not implemented.
6. PostgreSQL RLS policies are not enabled. Server-side scope checks exist, but RLS and automated cross-tenant tests remain required before production deployment.
7. Mobile is a first-pass shell. Native secure session storage, push permission flows, registration and real Android/iOS testing remain incomplete. iOS signing/build validation requires macOS/Xcode.
8. Authenticated browser end-to-end tests have not been run. Screenshots currently cover the web and mobile sign-in states only.

## Local setup

Use Node 26 and PNPM 12.31.0. Start PostgreSQL with `docker compose up -d db`. Copy `apps/server/.env.example` to `apps/server/.env`; the example is configured for the local Docker database. Replace the Better Auth secret before use outside local development. Run `pnpm install`, `pnpm db:generate`, `pnpm db:migrate`, `pnpm check-types`, and `pnpm build`.

Start the API, web client and mobile dev shell with `pnpm dev:server`, `pnpm dev:web`, and `pnpm dev:mobile`. The API health endpoint is `/health`; Better Auth endpoints are under `/api/auth/*`; authenticated product routes are under `/api/v1/*`.

No production credentials are committed. Real push delivery is not verified without provider configuration and registered physical devices.
