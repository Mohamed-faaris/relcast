# Relcast

Relcast is a multi-organization communications and action platform. The production workspace uses Hono REST with inferred Hono RPC types, Better Auth email/password, PostgreSQL + Drizzle, shared Zod contracts, TanStack Query, and shared React UI primitives.

## Workspace

- `apps/server`: Hono API, Better Auth, scoped authorization and outbox worker.
- `apps/client-web`: React web workspace.
- `apps/client-mobile`: React + Capacitor mobile shell.
- `apps/server-poc`, `apps/client-poc`: preserved notification prototype.
- `packages/database`: PostgreSQL schema and connection.
- `packages/contracts`: shared Zod schemas.
- `packages/api-client`: typed Hono client.
- `packages/ui`: shared components and theme tokens.

## Local setup

Use Node 26 and PNPM 12.31.0.

```sh
docker compose up -d db
cp apps/server/.env.example apps/server/.env
pnpm install
pnpm db:generate
pnpm db:migrate
pnpm check-types
pnpm build
```

The example database URL points to the local PostgreSQL container on port `55432`. Replace `BETTER_AUTH_SECRET` with a random value of at least 32 characters before using this outside local development.

Run the API with `pnpm dev:server`, web with `pnpm dev:web`, and mobile web shell with `pnpm dev:mobile`. The API health endpoint is `/health`; Better Auth endpoints are under `/api/auth/*`; authenticated product routes are under `/api/v1/*`.

## API typing

`apps/server` exports `AppType`; `packages/api-client` uses `hc<AppType>`. Web and mobile import the same client, so route paths, request input and response JSON are inferred from Hono route definitions. Request bodies are validated with shared Zod schemas.

## Security and delivery

Product routes require a Better Auth session. Organization membership is checked independently from scoped role grants; tags do not grant permissions. The outbox worker persists notification jobs, but provider dispatch, retries and reminders are still incomplete. Keep server credentials out of client environment files. The notification POC remains isolated and is not production identity or push delivery.

See [docs/OBJECTIVES.md](docs/OBJECTIVES.md) for acceptance status and [docs/IMPLEMENTATION.md](docs/IMPLEMENTATION.md) for implemented scope and remaining work.
