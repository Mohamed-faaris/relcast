# Relcast implementation plan

## Goal
Turn the starter and notification POC into the first usable Relcast product foundation on a separate work branch.

## Preserve
- PNPM + Turborepo.
- Hono REST API and Hono RPC route inference.
- Better Auth email/password only.
- PostgreSQL + Drizzle as the only persistent store.
- Capacitor Firebase Messaging/FID work.
- Product goals, UI rules, and lean integration/regression methodology.

## Work
1. Create production workspaces: server, client-web, client-mobile, database, contracts, api-client, UI, and shared application screens.
2. Add Docker Compose PostgreSQL with explicit local-only credentials and validated .env.example files.
3. Implement Better Auth, Drizzle schema/migrations, organization/membership/tag/group/role, communications/actions/responses, device/delivery/event persistence, and Hono REST routes.
4. Build the typed Hono client and TanStack Query integration used by both clients.
5. Build the Relcast screens for dashboard, inbox, communications, groups, people/tags, monitoring, settings, authentication, and read-only sharing.
6. Apply the documented shared UI system: semantic tokens, light/dark themes, responsive layouts, accessible interactions, and reusable local components.
7. Add a small set of high-value API integration and browser regression tests. Run PostgreSQL in Docker.
8. Capture full-page desktop/mobile screenshots, review them, and submit screenshots plus a concise review report as CI artifacts.
9. Update README/TECHNICAL/plan with the implemented state and exact verification evidence.

## Acceptance
- pnpm install, build, type checks, migrations, API integration tests, and browser tests pass.
- Docker PostgreSQL starts with the documented example environment.
- Email/password authentication works; organization data is scoped to authorized memberships.
- A user can create an organization, define tags/groups, publish a communication with actions, respond, monitor responses, and share read-only content.
- Both client workspaces consume the same server-inferred typed REST API and shared application code.
- All main routes render at desktop and mobile sizes and are captured in a review artifact.
- No real credentials are committed. Real Firebase/APNs delivery remains explicitly dependent on external project credentials/devices.

## Risks
- The laptop's remote agent is currently offline. Work proceeds on a separate GitHub branch and CI will provide reproducible Docker/browser verification. Local worktree synchronization and on-device native push tests remain pending until that machine reconnects.
- Email sending and real Firebase credentials are not configured; the app will provide email/password auth and explicit push configuration without pretending outbound email or live push was verified.
