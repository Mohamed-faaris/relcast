# Relcast QA seed data

This seed creates a deterministic demo workspace for authenticated UI testing. It does not create or modify authentication credentials.

## Prerequisite

1. Start the local PostgreSQL database and API.
2. Open the web app and register a dedicated QA account through the normal Relcast sign-up flow.
3. Use that account's email address when running the seed. The script looks up the existing Better Auth user record; it never writes a password, account credential, or session.

## Run

From the repository root:

```sh
psql "$DATABASE_URL" -v qa_email='relcast.qa@example.test' -f apps/server/scripts/seed-qa.sql
```

Replace the example email with the exact email used to register the QA account. `DATABASE_URL` must point to the intended local/test database. The script runs in a transaction and aborts if the account does not exist.

## Seed contents

- One workspace: `Relcast QA Workspace` (`relcast-qa-demo`).
- Five active workspace members, including the registered QA user. Four directory-only demo users are inserted without login credentials.
- Three tags with open, assigned, and approval join policies, plus representative memberships.
- Three groups with active and pending-approval states and representative memberships.
- Three published communications with normal, important, and urgent priorities, addressed to all seeded members.
- An acknowledgment action, a task action, one existing response, and activity events for the Activity and Tasks views.
- An organization-owner role and grant for the QA user.

## Repeatability and safety

The seed uses stable IDs and conflict handling so rerunning it updates the same demo records instead of creating duplicate workspaces, groups, communications, or actions. It does not delete existing rows. It creates or updates the named QA demo workspace and its fixed-ID fixtures; do not use those IDs for hand-authored data. The additional demo users use `example.test` addresses and have no sign-in accounts.

The script is intended for a local or disposable QA database, not production. It does not create a login session; sign in normally after seeding. If the QA account is not yet registered, register it first.

## Expected UI coverage

| View | Seed data |
|---|---|
| Inbox | Three communications and priority variation |
| Tasks | One pending task action |
| Groups | Three groups with active and pending states |
| People | Five workspace members |
| Activity | Three communication events |
| Settings | Registered QA account and workspace context |
| Create communication | Five active recipients |

The Create communication workflow can be opened and filled with sample content after sign-in. Publishing from the UI creates a real communication and should be done only in the disposable QA database.