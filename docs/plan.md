# QA seed data implementation plan

## Goal

Provide repeatable local fixture data for authenticated Relcast UI screenshots without bypassing Better Auth or fabricating sessions.

## Constraints

- The QA user must be registered through the normal Better Auth sign-up flow.
- Seed only the explicitly named `relcast-qa-demo` workspace and stable fixture IDs.
- Use `example.test` addresses for directory-only fixture members.
- Do not add credentials or session tokens to source control.

## Implementation

- Add a transactional, repeatable PostgreSQL seed script.
- Document prerequisites, invocation, fixtures, safety boundaries, and UI coverage.

## Verification

- Review SQL against the current Drizzle schema and API view requirements.
- Run syntax/seed verification against the local QA database if a registered QA user is available.
- Run repository checks that are relevant to documentation/SQL changes.

## Result

Seed SQL and usage documentation are added. The script was executed twice against the local PostgreSQL container using a temporary validation user, confirming the SQL and repeatability. All temporary validation records were then removed. A real QA account still needs to be registered through Better Auth before the UI screenshot workflow can use this seed.