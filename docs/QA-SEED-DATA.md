# Relcast QA seed data

This document defines the local QA fixture convention and the intended Better Auth + application-data seeding flow.

> **Repository status:** the current Relcast codebase does not yet include Better Auth, a PostgreSQL/Drizzle data layer, or the production workspace schema. The example below is the integration pattern to use when those pieces are added. It is not currently an executable seed command. Do not add raw SQL or write Better Auth internal user, account, or session tables directly.

## Example local QA account

Use one clearly identified, disposable local account with fixed example credentials:

| Field | Example |
|---|---|
| Name | Relcast QA |
| Email | qa@relcast.local |
| Password | RelcastDemo123! |

These values are public development examples, not secrets. They must only be used with a local or disposable QA database. Never reuse them in production or for a real account.

## Seeding approach

Use the Better Auth server API to create the login identity through the same supported authentication flow as the application. Use the application's data-access layer (for example, Drizzle ORM) for Relcast-owned workspace and fixture records.

Conceptual Better Auth example:

```ts
const qaAccount = {
  name: "Relcast QA",
  email: "qa@relcast.local",
  password: "RelcastDemo123!",
};

const result = await auth.api.signUpEmail({
  body: qaAccount,
});

const qaUser = result.user;
```

Adapt this call to the installed Better Auth version and the project's actual auth configuration. Make the seed idempotent: look up the QA user by its exact email first, and only call sign-up when it does not exist. Do not reset an existing password on every run. If the account already exists, retain its credentials and reuse its user ID.

After obtaining the user ID, use the application's ORM to create or update the demo workspace and its fixtures. Do not use raw SQL, direct inserts into Better Auth-owned tables, or hand-crafted sessions.

## Fixture contents

The intended demo workspace is **Relcast QA Workspace** (`relcast-qa-demo`).

- One QA owner account, created through Better Auth.
- Four directory-only example members: Aarav Kumar, Nila Raman, Dev Shah, and Mira Joseph. These are application fixture profiles, not login accounts.
- Three tags: Computer Science, Announcements, and Final Year.
- Three groups: Robotics Club, Hackathon Team, and Open Source Circle.
- Three published communications with normal, important, and urgent priorities.
- An acknowledgment action and a task action, plus a representative response and activity events.
- An organization-owner role and grant for the QA account.

Use stable fixture identifiers or unique natural keys and upsert semantics so rerunning the seed does not create duplicate workspaces or fixtures. Keep all fixture writes scoped to the named QA workspace. Do not delete unrelated records.

## Expected UI coverage

| View | Seed data |
|---|---|
| Inbox | Three communications with priority variation |
| Tasks | One task action and a representative response |
| Groups | Three groups with active and pending states |
| People | QA account and four directory-only members |
| Activity | Communication activity events |
| Settings | QA account and workspace context |
| Create communication | Five workspace recipients |

## Intended command

When the Better Auth integration and database layer exist, expose a TypeScript seed script through the server package:

```sh
pnpm --filter @relcast/server seed:qa
```

The command should use the local application's configured database connection, create/reuse the example QA account through Better Auth, and seed application fixtures through the ORM. Until that server package and auth integration exist, this command is illustrative and must not be presented as runnable.
