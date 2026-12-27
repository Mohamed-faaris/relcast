# Relcast Technical Design

## 1. Purpose and architecture status

Relcast is a multi-organization communication and action platform for colleges and similar institutions. The system must support organization-scoped users and memberships, groups, tags, communications, polls, forms, tasks, checklists, acknowledgments, and notifications.

This document separates the **current notification proof of concept (POC)** from the **target production architecture**:

- The POC is the existing implementation used to validate Firebase push delivery across web, Android, and iOS. It has a Hono server, a Capacitor client, and in-memory state.
- The target architecture is the production direction for the application. It adds persistent PostgreSQL storage, authentication, organization-level authorization, a typed REST API, and shared web/mobile data access.
- The target structure below is a design, not a claim that those folders or production features have already been implemented.

The POC remains useful as a notification transport experiment. Its in-memory persistence, test-user identity, and shared admin token are not production foundations.

## 2. Current repository baseline

The repository currently contains:

    relcast/
    ├── apps/
    │   ├── app/                         Main React + Vite starter
    │   ├── client-poc/                  React + Capacitor notification POC
    │   └── server-poc/                  Hono + Firebase notification POC
    ├── packages/
    │   ├── notification-contracts/      Shared POC Zod schemas and types
    │   └── typescript-config/            Shared TypeScript configurations
    ├── docs/
    │   ├── PRODUCT.md
    │   └── TECHNICAL.md
    ├── package.json
    ├── pnpm-workspace.yaml
    └── turbo.json

PNPM workspaces manage apps and packages. Turborepo coordinates their build, development, and type-check tasks.

## 3. Target production repository structure

The intended production structure is:

    relcast/
    ├── apps/
    │   ├── server/                      Hono API and server-side application
    │   ├── client-web/                  React web application
    │   └── client-mobile/               React + Capacitor mobile application
    ├── packages/
    │   ├── database/                    PostgreSQL schema, Drizzle, migrations
    │   ├── contracts/                   Reusable Zod schemas and domain contracts
    │   ├── api-client/                  Typed Hono client and shared Query functions
    │   └── typescript-config/            Shared TypeScript configurations
    ├── docs/
    │   ├── PRODUCT.md
    │   └── TECHNICAL.md
    ├── package.json
    ├── pnpm-workspace.yaml
    ├── pnpm-lock.yaml
    └── turbo.json

### 3.1 Migration from the current layout

| Current path | Target path | Notes |
|---|---|---|
| apps/app | apps/client-web | Main production web client |
| apps/client-poc | apps/client-mobile | Preserve useful Capacitor and push work; remove POC-only UI and assumptions |
| apps/server-poc | apps/server | Evolve the Hono server into the production API |
| packages/notification-contracts | packages/contracts | Keep reusable schemas; avoid maintaining duplicate API type definitions |
| — | packages/database | Add PostgreSQL and Drizzle ownership |
| — | packages/api-client | Add the shared, inferred Hono client and TanStack Query integration |

This is a planned migration. Do not rename or move the folders as part of a documentation-only change.

## 4. Technology decisions

| Area | Decision | Responsibility |
|---|---|---|
| Monorepo | PNPM workspaces + Turborepo | Dependencies and task orchestration |
| Server | Hono on Node.js | HTTP API, middleware, route handlers |
| API transport | REST over HTTP | Standard GET, POST, PATCH, and DELETE endpoints |
| API typing | Hono RPC client, hc | Infer client request and response types from server routes |
| Runtime validation | Zod with Hono validation middleware | Validate incoming request data |
| Authentication | Better Auth | Email and password authentication |
| Database | PostgreSQL | Durable application data |
| ORM and migrations | Drizzle ORM + Drizzle Kit | Typed SQL access, schema, and migrations |
| Web client | React + Vite | Browser application |
| Mobile client | React + Vite + Capacitor | Android and iOS application using the shared React client |
| Server state | TanStack Query | Fetching, caching, synchronization, and mutations |
| Push delivery | Firebase Cloud Messaging | Push transport for supported platforms |

Use a PostgreSQL hosting provider independently of the application architecture. Neon is a possible provider, not a requirement of the database package.

Do not introduce tRPC, a custom RPC transport, an OpenAPI-generated client, Scalar, or a documentation UI for this design. The API remains ordinary REST. Hono's client is used for compile-time type inference, not to replace HTTP with a custom protocol.

## 5. Typed REST API with Hono RPC

### 5.1 Required client experience

The server is the source of truth for API types. A web or mobile developer must be able to call a typed endpoint and receive inferred parameter, query, body, and response types without manually writing a second set of endpoint interfaces or mapping each endpoint in the frontend.

Hono provides this through its RPC client, named hc:

1. Define REST routes in Hono.
2. Validate request input with Zod.
3. Return response values through Hono's typed response helpers, such as c.json().
4. Export the inferred AppType from the server application.
5. Instantiate hc<AppType> in the shared api-client package.
6. Use that client from TanStack Query functions and hooks in both clients.

The request still travels over normal HTTP to a readable REST path. For example, a GET request to /api/v1/organizations remains a GET request to that path.

### 5.2 Server route example

The production server should keep route definitions in a module that can be imported for its type without starting the HTTP listener.

    import { Hono } from 'hono'
    import { zValidator } from '@hono/zod-validator'
    import { z } from 'zod'

    const createOrganizationSchema = z.object({
      name: z.string().min(1),
    })

    const organizationsRoute = new Hono()
      .get('/', async (c) => {
        const organizations = await listOrganizations()
        return c.json({ organizations })
      })
      .post(
        '/',
        zValidator('json', createOrganizationSchema),
        async (c) => {
          const input = c.req.valid('json')
          const organization = await createOrganization(input)
          return c.json({ organization }, 201)
        },
      )

    const app = new Hono()
      .route('/api/v1/organizations', organizationsRoute)

    export type AppType = typeof app
    export { app }

This is illustrative structure; service functions and database implementation are added when the production server is implemented.

### 5.3 Client example

The shared api-client package imports the server application type only:

    import { hc } from 'hono/client'
    import type { AppType } from '@relcast/server/types'

    export const api = hc<AppType>(API_BASE_URL)

A client call then follows the route shape:

    const response = await api.api.v1.organizations.$get()
    const data = await response.json()

The client receives TypeScript inference from the server route. It does not need a separate OrganizationResponse interface maintained by hand.

### 5.4 Route typing requirements

Hono RPC depends on preserving the inferred type of the registered routes. Follow these rules:

- Export AppType from the composed Hono application or the exact route group intended for client use.
- Chain route definitions and route composition so their types are retained.
- Avoid broad annotations such as assigning the completed application to a plain Hono type; that can erase the route information needed by hc.
- Keep the route-definition module separate from the Node server startup module.
- Use strict TypeScript settings in both the server and client projects.
- Use TypeScript project references or an equivalent build dependency so the client can resolve the server's generated type declarations.
- The api-client package must use import type for AppType. It must not create a runtime dependency from a browser bundle to the server application.
- If the route type becomes too expensive for the editor as the API grows, split route groups and their client types by domain rather than abandoning inference prematurely.

Hono RPC infers request input from validators and response types from typed handler returns. It does not automatically validate response JSON at runtime. Runtime response validation can be added where a concrete boundary requires it, but it must not become a second manually maintained frontend type map.

### 5.5 Error handling

Use normal HTTP status codes and a consistent JSON error shape for API failures. Query functions in api-client should check response status and turn unsuccessful responses into errors that TanStack Query can handle.

Do not treat a successful HTTP send or provider response as proof that a notification was received or acknowledged. Those are separate domain events.

## 6. Package responsibilities

### 6.1 apps/server

- Owns the Hono application, route registration, middleware, services, authentication configuration, authorization checks, and server-side integrations.
- Is the only application that imports the database package at runtime.
- Exposes a type-only entry point for AppType to the api-client package.
- Keeps the HTTP application definition separate from the Node listener and process startup.
- Organizes routes and services by product domain rather than by database table alone.

### 6.2 apps/client-web

- Owns the browser UI and browser-specific behavior.
- Uses the shared api-client package for server communication.
- Uses TanStack Query for remote server state.
- Must not access the database directly or duplicate server API response interfaces.

### 6.3 apps/client-mobile

- Uses React and Capacitor to ship the mobile application to Android and iOS.
- Reuses the same API client, query functions, validation contracts, and product behavior as the web client wherever practical.
- Keeps native capabilities such as push registration and notification listeners behind platform-specific modules.
- Must not contain Firebase Admin credentials or database access.

### 6.4 packages/database

- Owns the Drizzle schema, PostgreSQL connection setup, migration configuration, and migration files.
- Is imported at runtime by the server only.
- Contains database definitions and persistence helpers, not HTTP routes, React code, or UI state.
- Keeps Better Auth tables in the same PostgreSQL database and coordinated migration process as Relcast domain tables.
- Does not expose database connections or query capabilities to web or mobile clients.

### 6.5 packages/contracts

- Owns reusable Zod schemas and domain-level validation definitions that genuinely need to be shared.
- Can export inferred TypeScript types from those schemas.
- Must not duplicate every API request and response interface just to make the frontend compile; Hono RPC already infers those from server routes.
- Should contain no Firebase Admin implementation, database connection, route handlers, or UI components.

### 6.6 packages/api-client

- Owns the configured Hono hc client.
- Exposes shared typed API access for both web and mobile.
- Contains reusable TanStack Query query keys, query functions, mutation functions, and hooks where sharing is useful.
- Imports AppType from the server through a type-only dependency.
- Contains no server runtime implementation and no independent manually maintained endpoint type map.

### 6.7 packages/typescript-config

- Owns shared TypeScript base, React, and Node configurations.
- Enables strict typing consistently, including in the server/client projects that participate in Hono RPC inference.

## 7. Authentication and authorization

Better Auth provides authentication. The initial authentication method is email and password only. Do not add social login, OAuth providers, phone login, or other authentication methods as part of the initial design.

Mount Better Auth's handler inside the Hono application under its auth base path, normally /api/auth/*. The handler can receive the raw Web Request from Hono. Keep authentication configuration on the server.

Authentication and authorization are different responsibilities:

- Better Auth establishes the authenticated user and session.
- Relcast domain data determines which organizations the user belongs to and what they may do in each organization.
- Organization memberships and roles remain Relcast application data; they are not replaced by Better Auth.
- Every protected server operation must check the authenticated session and the user's permission for the requested organization and action.
- A client-supplied organization ID, role, or user ID is not proof of authorization.

Use secure session cookies for browser authentication. Configure allowed origins and credentialed CORS explicitly when the clients and API use different origins. Never combine credentialed requests with a wildcard origin.

The Capacitor mobile session flow must be tested on real Android and iOS devices. Confirm cookie behavior in the native WebView before finalizing mobile persistence. Do not introduce custom long-lived token storage or a second authentication system without a demonstrated platform requirement.

## 8. Database and data ownership

### 8.1 PostgreSQL and Drizzle

PostgreSQL is the durable source of truth for production Relcast data. Drizzle provides typed database access and schema definitions. Drizzle Kit manages schema migrations.

The database package owns one coherent schema and migration workflow. Better Auth's required tables are included in that database and coordinated with Relcast's domain schema. Avoid competing migration processes that can drift from one another.

Only the server connects to PostgreSQL. Clients communicate through the REST API.

### 8.2 Domain model boundaries

The eventual schema is expected to cover these conceptual areas:

- Identity and access: users, sessions, organizations, organization memberships, and roles or permissions.
- Organization structure: groups, tags, group membership, and approval state for groups that require moderation.
- Communication: messages or announcements, audiences, delivery configuration, and attachments where required.
- Actions: polls, forms, tasks, checklists, responses, and acknowledgments.
- Notifications: notification records, recipients, device installations, delivery attempts, reminder state, and event history.

This list is a domain outline, not a final table-by-table schema. Define exact columns, indexes, constraints, and relationships when implementing each domain.

### 8.3 Tenant isolation

Organization isolation is a core security requirement, not an optional filter in the UI.

- Every organization-owned record must have an organization scope, directly or through a constrained parent relationship.
- Resolve the authenticated user's organization membership on the server.
- Scope reads, writes, updates, deletes, and background jobs to the authorized organization.
- Never trust a client-provided organization ID without checking membership and permission.
- Enforce relationships with foreign keys and appropriate uniqueness constraints. Use organization-scoped composite constraints where they prevent cross-tenant references.
- Cross-organization access is allowed only through an explicit, authorized operation.
- Apply the same authorization rules to background jobs, notification dispatch, exports, and administrative operations.

Do not implement tenant isolation only in route middleware if lower-level service functions can be called by background workers. The organization scope must be explicit throughout the service boundary.

## 9. TanStack Query and client data flow

TanStack Query manages remote server state in both React clients:

- Queries load and cache server data.
- Mutations create or update server data.
- Mutation success invalidates or updates the relevant query cache.
- Query keys are centralized in the shared api-client package when reused.
- Loading, error, stale, and refetch behavior is handled consistently by query functions and hooks.

The API client is responsible for typed HTTP calls. TanStack Query is responsible for caching and synchronizing their results. Keep those responsibilities separate.

Do not put server-owned data into a second global client store merely to cache API responses. Component state or a lightweight client-state solution can still be used for UI-only state such as open dialogs, active tabs, and temporary form drafts.

## 10. Production notification direction

Firebase Cloud Messaging remains a delivery transport, not the source of truth for notifications or recipient actions.

Production notification state must be durable:

- Persist the notification, intended recipients, and delivery attempts in PostgreSQL.
- Track provider acceptance, device receipt where observable, opening, and acknowledgment as distinct events.
- Support multiple installations per user.
- Stop reminders when a recipient acknowledges, a notification expires, or the configured reminder policy is exhausted.
- Keep organization authorization in the server when resolving recipients and dispatching notifications.

The current POC uses in-memory state and an in-process reminder sweep. That is acceptable for the POC only. Production reminder scheduling must survive server restarts. Implement a durable job/outbox or worker design when notification processing is built for production. Do not add Redis, BullMQ, Kafka, or another queue system until throughput and operational requirements justify the additional infrastructure.

Preserve the useful FID-based Firebase work from the POC. Firebase credentials remain server-only, and delivery measurement must not confuse FCM provider acceptance with device display or user acknowledgment.

## 11. POC implementation reference

The existing notification POC documentation below describes the current experiment, not the production architecture. Its routes, in-memory state, test identity, and setup instructions must not be copied into production unchanged.

### 11.1 POC notification architecture

    React Web / Capacitor Android / Capacitor iOS
                       |
              Firebase Messaging SDK
                       |
              Firebase Installation ID
                       |
              POST /api/devices/register
                       |
                       v
                 Hono POC server
              /        |         \
          routes     services   memory state
                       |
                  Firebase Admin
                       |
                 FCM HTTP v1
                       |
               FCM / APNs / Web Push
                       |
              Target device or browser
                       |
        received / opened / acknowledge events

The POC backend owns test-recipient targeting, notification creation, reminder scheduling, event history, and acknowledgment state. Firebase is a delivery transport.

WebSocket delivery is deferred. First establish whether FCM works for foreground, background, and terminated states on the target platforms.

### 11.2 Firebase identifiers and registration

Use Firebase Installation IDs (FIDs) for individual installation targeting. The POC uses @capacitor-firebase/messaging to register the app instance and listen for its registered event. The installation ID is uploaded to the POC server.

For Android and iOS, enable Firebase Installation IDs in the native project:

- Android: add the firebase_messaging_installation_id_enabled metadata flag in AndroidManifest.xml.
- iOS: set FirebaseMessagingInstallationIdEnabled to true in App/Info.plist.

For Web:

- Initialize the Firebase Web app configuration.
- Serve firebase-messaging-sw.js from the root of the client origin.
- Generate a Web Push VAPID key in Firebase and pass it during registration.
- Web Push requires a secure context (HTTPS), except localhost.

The server sends with Firebase Admin SDK using the fid field. Firebase credentials must never be exposed to the client.

### 11.3 POC platform configuration

**Android**

- Register a Firebase Android app using the POC app ID com.relcast.clientpoc.
- Place google-services.json in apps/client-poc/android/app/.
- Enable FID registration in AndroidManifest.xml.
- Create the relcast_alerts notification channel with high importance before registering for push.
- Test on a real Android device with Google Play services. Android 13+ requires notification permission.

**iOS**

- Register a Firebase iOS app using bundle ID com.relcast.clientpoc.
- Add GoogleService-Info.plist to the Xcode project under ios/App/App/.
- Upload an APNs authentication key to Firebase Cloud Messaging settings.
- Enable the Push Notifications capability and configure signing in Xcode.
- Set FirebaseMessagingInstallationIdEnabled to true in Info.plist.
- The current Capacitor Firebase Messaging plugin setup must follow the plugin's supported native package manager instructions.
- Test APNs delivery on a real iPhone. iOS builds require macOS and Xcode.

**Web**

- Register a Firebase Web app.
- Copy apps/client-poc/public/firebase-config.example.js to firebase-config.js and fill in the Firebase Web app config.
- Set the same Web app values and VAPID key in apps/client-poc/.env.
- Keep firebase-config.js ignored by Git.
- Test foreground, background, and closed-browser behavior separately.

Firebase client configuration is public app configuration, not a service-account credential. Never put a Firebase service-account JSON or private APNs key in a client directory.

### 11.4 POC server structure

    apps/server-poc/
    ├── src/
    │   ├── index.ts
    │   ├── integrations/
    │   │   └── firebase.ts
    │   ├── routes/
    │   │   ├── devices.ts
    │   │   ├── notifications.ts
    │   │   ├── events.ts
    │   │   └── dashboard.ts
    │   ├── services/
    │   │   └── notifications.ts
    │   └── state/
    │       └── memory.ts
    ├── .env.example
    ├── package.json
    └── tsconfig.json

The POC server starts the Hono application and reminder sweep. Routes validate requests and call services or read in-memory state. Firebase integration initializes Firebase Admin and sends to a single FID. The memory module holds installations, notifications, recipients, attempts, and events.

No database layer exists in the POC. All state disappears when the server restarts. The reminder worker is in-process and suitable only for short POC experiments.

### 11.5 POC client structure

    apps/client-poc/
    ├── public/
    │   ├── firebase-messaging-sw.js
    │   ├── firebase-config.example.js
    │   └── manifest.webmanifest
    ├── src/
    │   ├── api.ts
    │   ├── push.ts
    │   ├── App.tsx
    │   ├── main.tsx
    │   └── style.css
    ├── capacitor.config.ts
    ├── .env.example
    ├── package.json
    └── tsconfig.json

The POC api.ts is a small HTTP client. The production clients should use the shared Hono client in packages/api-client instead. The POC push.ts isolates platform detection, permissions, FID registration, push listeners, and Android notification-channel creation.

Keep Capacitor-specific code behind platform modules. Product components should not need to know which platform they are running on.

### 11.6 POC in-memory state model

The POC keeps five in-memory collections:

| Collection | Purpose |
|---|---|
| devices | FID, test user, platform, permission, active state |
| notifications | Title, body, target, priority, reminder interval, expiry |
| recipients | Per-user pending/acknowledged/expired state and reminder count |
| attempts | Per-installation FCM send attempts and provider result |
| events | Client-reported receipt, opening, acknowledgment, and device events |

One test user can register multiple installations. Notification targeting is user-based, and dispatch fans out to all active installations associated with that test user. The dashboard shows only the last eight characters of each FID.

### 11.7 POC API surface

| Method | Path | Purpose |
|---|---|---|
| GET | /api/health | API status and Firebase configuration |
| POST | /api/devices/register | Register or update a FID for a test user |
| POST | /api/devices/unregister | Disable a test installation |
| POST | /api/notifications | Create and send; requires POC admin bearer token |
| POST | /api/events | Record client foreground receipt or open event |
| POST | /api/notifications/:id/acknowledge | Acknowledge as a registered test installation |
| GET | /api/inbox/:userId | Get notifications for a test user |
| GET | /api/dashboard | Get devices, notifications, attempts, and events |

The POC uses a shared admin token for the sender panel. It is not a real authentication design. Device registration and test-user identity are also unauthenticated and must not be exposed as a public service.

### 11.8 POC notification lifecycle and measurement

Track distinct events rather than a single delivered flag:

| Status/event | Meaning |
|---|---|
| queued | POC created the notification |
| provider_accepted | FCM accepted the send request and returned a message ID |
| failed | FCM rejected that installation's send attempt |
| received | Client explicitly reported foreground receipt |
| opened | Client reported a notification tap or action |
| acknowledged | Recipient explicitly acknowledged the notification |
| expired | Reminder window ended before acknowledgment |

FCM accepting a send request does not prove that a device received or displayed it. The plugin foreground receipt callback is not a universal background delivery callback. Android and iOS expose different background event behavior. Background notifications should be evaluated through the OS notification and subsequent open or acknowledgment actions.

Do not infer delivery from online status. Do not count a provider message ID as a read receipt.

### 11.9 POC reminder behavior

A reminder is a new notification send round for recipients still pending acknowledgment. It is not a transport-level retry guarantee.

For each notification recipient:

- Send immediately to all active registered installations.
- Schedule the next round using the configured reminder interval.
- Stop when the recipient acknowledges, the maximum send count is reached, or the notification expires.
- Record every per-device provider result.
- Use one in-memory sweep loop and prevent concurrent dispatches for the same recipient.

The POC has no durable job queue. A server restart loses pending schedules.

### 11.10 POC urgency and platform limits

The POC exposes normal, urgent, and critical labels and uses high transport priority for non-normal messages. These labels cannot override operating-system settings.

Test Android notification channels, sound, vibration, and permission behavior; iOS alert, sound, badge permissions, and APNs delivery; browser permission and service-worker behavior; foreground, background, terminated, offline, and reconnect cases; and notification tap/open behavior.

Continuous ringing, bypassing silent mode, guaranteed display, and unrestricted background execution are not promised. iOS critical alerts require a special Apple entitlement and approval. Treat continuous ringing as a separate feasibility experiment, not a baseline push feature.

### 11.11 Running the POC

Install dependencies from the repository root:

    npm install --global pnpm@12.31.0
    pnpm install

Configure:

    cp apps/server-poc/.env.example apps/server-poc/.env
    cp apps/client-poc/.env.example apps/client-poc/.env
    cp apps/client-poc/public/firebase-config.example.js apps/client-poc/public/firebase-config.js

Set FIREBASE_PROJECT_ID and GOOGLE_APPLICATION_CREDENTIALS in server-poc/.env. GOOGLE_APPLICATION_CREDENTIALS must point to a service-account JSON stored outside the repository. Set POC_ADMIN_TOKEN to a long random development secret.

Set VITE_FIREBASE_* and VITE_FIREBASE_VAPID_KEY in client-poc/.env. Set VITE_API_URL to an API URL reachable from the client device.

Run:

    pnpm dev:poc

Open the Vite client at http://localhost:5173. The API listens at http://localhost:4000.

For remote phone testing, localhost refers to the phone itself. Use a LAN-reachable host for native API calls, or an HTTPS tunnel. Web Push requires HTTPS except on localhost. Add the client origin to CLIENT_ORIGIN when using a non-default host.

### 11.12 POC security boundaries

- Never commit service-account JSON, APNs private keys, or native Firebase config files.
- Never expose Firebase Admin credentials to Vite or Capacitor clients.
- Keep FIDs out of the dashboard and logs except for the short suffix.
- Keep push payloads small and do not include private college or student information.
- Validate POC API requests with Zod contracts.
- Do not use this POC with real student accounts or sensitive messages.
- The POC admin token and caller-supplied test user ID are not production authentication or authorization.
- Keep the POC server on a trusted development network.

## 12. Implementation order

Implement the target architecture incrementally:

1. Establish the production workspace names and package boundaries. Preserve the existing POC until the production clients and server can replace its responsibilities.
2. Add the PostgreSQL database package, Drizzle schema, migration workflow, and environment configuration.
3. Integrate Better Auth with email/password and the Drizzle adapter. Verify session behavior in both browser and Capacitor clients.
4. Build the Hono production app with health and authentication routes, then add organization and membership authorization.
5. Establish the Hono RPC type export and shared api-client package. Verify that a server route change updates client compile-time types without manual mapping.
6. Add TanStack Query functions and hooks shared by web and mobile.
7. Migrate product domains incrementally: organizations and memberships first, followed by groups/tags, communications, actions, acknowledgments, and notifications.
8. Move notification state and reminders from POC memory to durable persistence and a restart-safe worker/outbox design.
9. Run type checks, migration tests, authorization tests, and web/mobile integration tests before removing POC code.

## 13. Validation and acceptance criteria

The production foundation is ready when:

- Web and mobile use the same typed REST client.
- The client infers endpoint paths, request input, and response JSON types from Hono routes.
- No manually duplicated frontend API interfaces or endpoint mapping layer is required.
- Requests are validated with Zod on the server.
- Better Auth email/password sessions work in the web client and the chosen Capacitor mobile flow.
- PostgreSQL data survives server restarts and migrations are repeatable.
- Organization membership and permissions are checked server-side for every protected operation.
- Cross-organization data cannot be read or modified through an unscoped query.
- TanStack Query handles loading, errors, caching, and mutations consistently.
- Production notifications and reminder schedules are durable and distinguish provider acceptance from recipient acknowledgment.

The notification POC is successful when:

- Web, Android, and iOS installations can register FIDs and associate them with test users.
- The backend can target one FID through Firebase Admin without exposing credentials.
- Multiple installations for one user receive targeted sends where platform and network conditions permit.
- Foreground receipt and notification-open events are captured where the platform exposes them.
- Acknowledgment is recorded against the correct test user.
- Reminder rounds stop after acknowledgment or expiry.
- Provider acceptance, client receipt, display, opening, and acknowledgment remain distinct measurements.
- Platform-specific failure modes are documented before production notification requirements are finalized.

## 14. Decisions intentionally left open

The architecture choices above are settled for the initial production direction. The following details should be decided during implementation rather than guessed in advance:

- Exact PostgreSQL hosting provider and deployment topology.
- Exact table-level schema, indexes, and retention policies for each product domain.
- Email delivery provider and email verification policy.
- Final organization role and permission matrix.
- Mobile session persistence details after Capacitor device testing.
- Durable notification worker/outbox implementation and whether external queue infrastructure is needed.
- File and attachment storage provider.
- Production deployment, observability, backup, and recovery configuration.

Do not add microservices, Redis, Kafka, WebSockets, or extra infrastructure without a concrete requirement.

## 15. References

- [Hono RPC guide](https://hono.dev/docs/guides/rpc)
- [Hono route composition for RPC](https://hono.dev/examples/grouping-routes-rpc)
- [Better Auth Hono integration](https://better-auth.com/docs/integrations/hono)
- [Better Auth Drizzle adapter](https://better-auth.com/docs/adapters/drizzle)
- [Drizzle database connections](https://orm.drizzle.team/docs/connect-overview)
- [Drizzle PostgreSQL](https://orm.drizzle.team/docs/get-started-postgresql)
- [TanStack Query React overview](https://tanstack.com/query/latest/docs/framework/react/overview)
- [Turborepo repository structure](https://turborepo.dev/docs/crafting-your-repository/structuring-a-repository)
- [Turborepo task configuration](https://turborepo.dev/docs/reference/configuration)
- [Capawesome Capacitor Firebase Messaging](https://capawesome.io/docs/sdks/capacitor/firebase/cloud-messaging/)
- [Capacitor Local Notifications](https://capacitorjs.com/docs/apis/local-notifications)
- [Firebase: Send a message using the Admin SDK](https://firebase.google.com/docs/cloud-messaging/send/admin-sdk)
- [Firebase: Migrate registration tokens to FIDs](https://firebase.google.com/docs/cloud-messaging/migrate/tokens-to-fids)
- [Apple User Notifications](https://developer.apple.com/documentation/usernotifications)

## 16. Production workspace implementation note

The current production worktree has introduced `apps/server`, `apps/client-web`, `apps/client-mobile`, `packages/database`, `packages/contracts`, `packages/api-client`, and `packages/ui`. The original notification POC remains in its original apps and packages until the durable production push pipeline is implemented and validated.

The first production API slice uses Hono REST routes with `AppType` exported for Hono RPC inference, Better Auth email/password sessions, Drizzle/PostgreSQL persistence, shared Zod contracts, and TanStack Query in both clients. Organization membership and role grants are separate; audience selection resolves explicit users and tag memberships into a recipient snapshot constrained to active organization members.

See [IMPLEMENTATION.md](IMPLEMENTATION.md) for the exact implemented scope and remaining acceptance gaps. In particular, the outbox/job schema is present but production push dispatch, retries/reminders, device registration, RLS policies, complete group/tag/role moderation, read-only sharing, and full mobile native validation are not yet complete.

## 16. Production workspace implementation note

The production worktree introduces `apps/server`, `apps/client-web`, `apps/client-mobile`, `packages/database`, `packages/contracts`, `packages/api-client`, and `packages/ui`. The original notification POC remains in its original apps and packages.

The production API uses chained Hono REST routes for Hono RPC type inference, Better Auth email/password sessions, Drizzle/PostgreSQL persistence, shared Zod request validation, and TanStack Query. Organization membership and role grants are separate; tag audience resolution expands descendants and creates a membership-filtered recipient snapshot. The durable outbox worker claims pending events with row locks and creates notification jobs.

See [OBJECTIVES.md](OBJECTIVES.md) for the acceptance checklist and [IMPLEMENTATION.md](IMPLEMENTATION.md) for current implementation scope, verification evidence and remaining blockers. Provider delivery/retries/reminders, RLS, full moderation screens, read-only sharing and native mobile push/session validation are not yet complete.
