# Relcast Technical Design

## 1. Purpose

This document defines the initial technical direction for Relcast, with the notification layer as the first engineering priority.

The first milestone is a standalone notification proof of concept (POC). It must validate delivery behavior on real Android, iOS, and web clients before the team commits to the wider application architecture.

This is a working technical direction, not a final production architecture. Decisions that depend on device testing remain open.

## 2. Product and platform direction

| Area | Initial choice |
|---|---|
| Web application | React + Vite + TypeScript |
| Android application | Existing React application packaged with Capacitor |
| iOS application | Existing React application packaged with Capacitor |
| Native push transport | Firebase Cloud Messaging (FCM), with APNs for Apple delivery |
| Mobile notification APIs | Capacitor Push Notifications plugin |
| Local notifications | Capacitor Local Notifications plugin, where required |
| Web push | Firebase Web Messaging + service worker |
| Backend | Node.js / TypeScript |
| Live in-app updates | WebSocket, separate from push |
| Durable application data | PostgreSQL for the product; minimal storage for the POC |

Do not introduce Flutter or a separate React Native frontend. Capacitor is the selected mobile packaging approach because Relcast already has a React web client and should share its UI and application logic.

The mobile application is still a native iOS/Android project containing a WebView. Native capabilities are accessed through Capacitor plugins or small custom Swift/Kotlin plugins when necessary.

## 3. Notification architecture

### 3.1 High-level flow

The notification flow is:

1. A client registers its installation and push endpoint with the Relcast backend.
2. The backend resolves the intended recipients and their active device installations.
3. The backend creates notification records and schedules delivery attempts.
4. The backend sends push messages through the FCM HTTP v1 API.
5. FCM routes messages to Android, web push, or APNs for iOS.
6. Clients handle notification receipt, display, opening, and user actions where observable.
7. Clients report events and acknowledgments to the Relcast backend.

The backend owns recipient selection, authorization, scheduling, retries, expiry, and notification history. FCM is a delivery transport; it is not the source of truth for Relcast notification state.

### 3.2 Delivery channels

**Android**
- Capacitor native application.
- Register with the native push plugin and obtain an FCM registration token.
- Backend sends through FCM HTTP v1.
- Android notification channels define user-visible categories and importance.

**iOS**
- Capacitor native application.
- Configure the Apple Push Notification capability and APNs authentication in Firebase.
- Register for remote notifications and associate the resulting FCM token with the user's device.
- APNs and iOS notification settings control final presentation and delivery behavior.

**Web**
- React web application.
- Firebase Web Messaging with a service worker and VAPID configuration.
- Register a web push token separately from native device tokens.
- Browser permission and browser/OS support determine whether notifications can be displayed.

A web push token and a native FCM token are different client registrations. Store their platform and metadata explicitly.

### 3.3 Active-session updates

WebSocket may deliver immediate in-app updates while a user is connected. It must not replace push notifications.

A connected socket only proves that an application session is connected. It does not prove that a push notification was accepted, displayed, viewed, or acknowledged.

## 4. Backend responsibilities

The notification service must own:

1. **Recipient resolution** — resolve the target audience into individual user/device endpoints.
2. **Device registration** — associate push tokens with authenticated users and client installations.
3. **Dispatch** — submit push messages through FCM.
4. **Scheduling** — schedule reminders, retries, and expiry.
5. **Deduplication** — prevent duplicate dispatches for the same notification attempt.
6. **Response handling** — accept receipt, open, and acknowledgment events from clients.
7. **State history** — retain attempts and state transitions for monitoring.
8. **Token maintenance** — disable invalid or expired tokens when FCM reports them as such.
9. **Authorization** — ensure callers can notify only audiences they are allowed to reach.

Never send FCM credentials or service-account secrets to a client application. Backend credentials must remain server-side.

## 5. Notification lifecycle and semantics

Do not collapse all delivery states into a single delivered boolean.

Recommended POC states/events:

| State or event | Meaning |
|---|---|
| queued | Relcast accepted the notification for processing |
| dispatching | A delivery attempt is in progress |
| provider_accepted | FCM accepted the send request |
| client_received | The client explicitly reported receiving the message |
| displayed | The client reported presenting a local notification, where observable |
| opened | The user opened the notification or its destination |
| acknowledged | The user explicitly confirmed the requested information/action |
| failed | An attempt failed with a recorded reason |
| expired | The notification passed its expiry time |

These are not all guaranteed or universally observable on every platform. Provider acceptance does not prove that a device displayed the notification. Missing client events must remain unknown/pending rather than being treated as success.

Keep delivery state separate from business response state. Acknowledging a notification is not the same as completing a poll, form, or task.

## 6. Data model for the POC

Keep the POC data model deliberately small.

### Device installation

- id
- user_id
- platform (web, android, ios)
- push_provider (fcm)
- push_token (sensitive; never expose in public responses or logs)
- installation_id
- app_version
- permission_status
- last_seen_at
- created_at
- updated_at
- disabled_at

A user may have multiple installations and tokens. Token rotation must update the existing installation rather than creating uncontrolled duplicates.

### Notification

- id
- title
- body
- data (small routing/context payload)
- priority
- created_by
- created_at
- expires_at

### Notification recipient

- id
- notification_id
- user_id
- status
- acknowledged_at
- opened_at

### Delivery attempt

- id
- notification_recipient_id
- installation_id
- attempt_number
- provider_message_id (when returned)
- status
- error_code
- attempted_at
- next_attempt_at

Use an append-only event or attempt history for debugging. Do not store only the latest status if doing so would erase delivery evidence.

## 7. Retry and reminder behavior

Retries and reminders are different:

- **Retry:** repeat a failed or uncertain transport attempt according to a bounded policy.
- **Reminder:** send a new notification because the recipient has not completed the required action.

For the POC:

- Make the reminder interval configurable.
- Set a maximum attempt count and an expiry time.
- Stop reminders when the recipient acknowledges or the notification expires.
- Use a stable notification/recipient/attempt identifier for idempotency.
- Apply exponential backoff with a maximum delay to transient provider failures.
- Do not retry permanent errors such as invalid registration tokens; disable the invalid token.
- Avoid sending the same reminder to every device if one device has already recorded the relevant acknowledgment.

FCM may accept a message even when the device is offline. Configure message TTL/expiry deliberately. Provider acceptance is not a reason to mark the user as notified.

## 8. Urgency, sound, and background limitations

Relcast may define normal, important, urgent, and critical application priorities. These are product-level priorities; they do not override OS permissions or guarantee a particular presentation.

The POC must test:
- Android notification channels and importance.
- Sound and vibration behavior under user settings.
- iOS alert, sound, badge, and notification permission behavior.
- Notification actions and deep links.
- Behavior when the app is foregrounded, backgrounded, terminated, or the device is offline.

**Continuous ringing is not a guaranteed capability.** Android and iOS control notification presentation, sound, interruption, and background execution. iOS critical alerts require a special Apple entitlement and approval; ordinary apps cannot assume access to them. Repeated local notifications or push messages can also be throttled, grouped, suppressed, or disabled by user settings.

Treat continuous ringing as a separate feasibility experiment. Do not promise it as a baseline feature.

## 9. Security and privacy requirements

- Require authentication before registering a device to a user account.
- Verify ownership when replacing or unregistering a device token.
- Never trust client-provided user IDs for audience authorization.
- Resolve audiences and permissions on the backend.
- Keep FCM service credentials and APNs credentials out of client bundles and source control.
- Do not include sensitive personal data in push payloads. Send a notification identifier and fetch protected content after authentication.
- Validate notification action and acknowledgment requests against the authenticated recipient.
- Rate-limit registration, send, acknowledgment, and retry endpoints.
- Redact push tokens and secrets from logs.
- Support logout/device revocation and token invalidation.

## 10. POC scope

Build a small standalone notification test surface before implementing college structures, tags, groups, or role management.

### POC features

1. A sender page that creates a test notification for a selected test user.
2. A recipient page/app that registers its installation and push token.
3. FCM delivery to Android and iOS Capacitor clients.
4. Web push delivery from the React web client.
5. A notification tap/deep-link handler.
6. An explicit acknowledgment action.
7. A configurable reminder interval and expiry.
8. A simple event/attempt dashboard showing each recipient and installation.
9. A WebSocket test for active in-app delivery, kept separate from push.

Do not build the complete Relcast audience engine for this POC. Use a small fixed set of test users and devices.

### POC phases

| Phase | Work | Exit condition |
|---|---|---|
| 1. Registration | Register web, Android, and iOS installations | Tokens are associated with the correct test user and can be refreshed/revoked |
| 2. Basic push | Send a test push through FCM | Each target platform receives test messages in supported states |
| 3. Background behavior | Test foreground, background, and terminated states | Behavior and limitations are recorded per platform |
| 4. Acknowledgment | Open and acknowledge a notification | Backend records the correct recipient response |
| 5. Reminders | Add bounded reminder scheduling | Reminders stop after acknowledgment or expiry |
| 6. Observability | Add attempt history and dashboard | Provider failures and client events can be distinguished |
| 7. Reliability review | Repeat tests under network and permission changes | Known failure modes and acceptable product behavior are documented |

## 11. Test matrix

| Platform | Foreground | Background | App/browser closed | Offline then reconnect |
|---|---:|---:|---:|---:|
| Android + Capacitor | Test | Test | Test | Test |
| iOS + Capacitor | Test | Test | Test | Test |
| Chrome desktop | Test | Test | Test | Test |
| Firefox desktop | Test | Test | Test | Test |
| Android Chrome / PWA | Test | Test | Test | Test |
| iOS installed PWA | Test | Test | Test | Test |

Record OS/browser version, app version, permission state, network state, timestamp, provider response, client event, and whether the user acknowledged the message.

iOS native builds require macOS and Xcode. Android builds can be developed on Linux. iOS installed-PWA behavior should be tested separately from the Capacitor iOS application.

## 12. Success criteria

The POC is successful when:

- Android, iOS, and web clients can register and refresh their push endpoints.
- The backend can send targeted messages without exposing provider credentials.
- Foreground and background behavior is documented for each tested platform.
- Notification taps open the correct Relcast destination.
- Acknowledgments are authenticated and reflected in the sender dashboard.
- Reminders stop after acknowledgment or expiry.
- Duplicate attempts are controlled and traceable.
- Provider acceptance, client receipt/display events, and user acknowledgment are not confused.
- Known platform restrictions are documented before product requirements are finalized.

Do not define success as guaranteed delivery in every device state. Mobile operating systems, browser vendors, permissions, connectivity, and power management all affect delivery.

## 13. Decisions intentionally deferred

Do not settle these before the POC produces evidence:

- Final backend framework and deployment topology.
- Queue/scheduler technology for production scale.
- Exact retry and reminder policies.
- Whether a custom native Capacitor plugin is needed.
- Whether continuous ringing is feasible or should be removed from scope.
- Final database schema for organizations, tags, groups, roles, and communications.
- Production analytics and delivery SLAs.

## 14. Reference documentation

- [Capacitor](https://capacitorjs.com/docs)
- [Capacitor Push Notifications](https://capacitorjs.com/docs/apis/push-notifications)
- [Capacitor Local Notifications](https://capacitorjs.com/docs/apis/local-notifications)
- [Firebase Cloud Messaging](https://firebase.google.com/docs/cloud-messaging)
- [FCM for Web](https://firebase.google.com/docs/cloud-messaging/js/client)
- [FCM HTTP v1 API](https://firebase.google.com/docs/reference/fcm/rest)
- [Apple User Notifications](https://developer.apple.com/documentation/usernotifications)
