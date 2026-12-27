# QA seed data implementation plan

## Goal

Document a repeatable local QA fixture convention that creates the login identity through Better Auth and application fixtures through the project's data-access layer.

## Constraints

- Use the Better Auth server API for the QA login identity.
- Use the application ORM for Relcast-owned fixture records.
- Do not write raw SQL or directly mutate Better Auth-owned tables.
- Use fixed, clearly public example credentials for local QA only; no environment variables or secret-management setup is needed for this disposable example.
- Keep fixtures scoped to the named QA workspace and make repeated runs idempotent.

## Implementation

- Remove the standalone SQL seed script.
- Document the example QA account, Better Auth sign-up pattern, intended fixtures, and UI coverage.
- Clearly distinguish the conceptual integration from an executable command until Better Auth and the database layer exist in this repository.

## Verification

- Inspect current package dependencies and source to confirm whether Better Auth and the database layer are present.
- Check the documentation diff for consistency and ensure no SQL seeding instructions remain.

## Result

The raw SQL seed has been removed. The QA seed documentation now describes the Better Auth + ORM approach and includes common local example credentials. The current repository does not yet contain Better Auth, Drizzle, or the workspace schema, so no executable TypeScript seed command can be added or honestly verified in this change.
