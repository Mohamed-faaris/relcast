# Relcast

A multi-organization communication and action platform. Relcast helps colleges and other organizations reach the right people, request actions, and track participation in real time.

## Goals

- Reach precise audiences across multiple colleges, departments, classes, groups, and selected individuals.
- Let authorized students and staff create and publish communications within their permissions.
- Support flexible, tag-driven organizations without hardcoding college-specific structures.
- Deliver live web, browser-push, and PWA/mobile notifications.
- Collect acknowledgments, votes, forms, and task progress.
- Let authorized people monitor delivery, views, responses, and completion within their scope.
- Keep the product lightweight: simple forms and attachments, not a file-storage system or college ERP.

## Core concepts

- **Identity:** A person or organization represented in Relcast.
- **Relationship / membership:** Records how identities belong to or relate to organizations, departments, classes, and groups.
- **Tag:** A reusable, scoped label for organizing identities and building audiences. Names stay short (for example, `krce`, `cse`, `2027`, `student`, `unplaced`, `robotics`); scope and meaning are stored separately.
- **Group:** A community with owners, moderators, members, and a join policy.
- **Role grant:** A set of permissions assigned to an identity within a scope.
- **Communication:** A published item with content, an audience, and one or more actions.
- **Notification:** A delivery or reminder about a communication or required action.

## Organizations, tags, and audiences

- Support multiple colleges under one central platform, with strict separation between organizations by default.
- Do not hardcode college, department, class, club, committee, or team types. Represent organizational structures through identities, relationships, memberships, and tags.
- Support global tags and organization-scoped tags. Identical names can exist in different scopes.
- Allow authorized administrators to create namespaces and tags within their scope.
- Tags may have parent-child relationships. Selecting a parent includes eligible descendants for audience matching.
- A person may belong to multiple independent structures at once (for example, a college class, a club, and a placement group).
- Support manual, rule-based, and user-requested tag or group membership.
- Groups can be open to join, approval-based, or invitation-only. Student-created groups require approval before becoming active.
- Audience selection supports included tags, exclusions, combinations (AND/OR), and individually selected people.
- Tag membership is not an authorization grant. Permissions are checked separately.

## Roles and permissions

- Any authorized student or staff member may create communications.
- Publishing, audience reach, monitoring, membership management, and role assignment are separate permissions.
- Roles are configurable permission bundles, not a fixed list of hardcoded job titles.
- Grant roles to people within a tag or organizational scope. A person may hold different roles in different scopes.
- Support scoped administration, such as college, department, class, or group moderators.
- Permission inheritance can be configured. It may flow down an organizational hierarchy when allowed, but must not automatically cross into independent groups.
- Users cannot grant permissions they do not hold or are not allowed to delegate.
- Record permission and membership changes for audit.

## Communications and actions

A communication can combine content with multiple actions:

- **Announcement:** Information such as a timetable, notice, or update.
- **Poll / vote:** Single- or multiple-choice responses, including availability.
- **Form:** Feedback or other structured submissions.
- **Task:** An assigned action with status and deadline.
- **Checklist:** Multiple items with individual completion status.
- **Acknowledgment:** Explicit confirmation that a recipient has read or received the information.

Each action has its own response and completion state. Viewing a communication does not imply that its tasks are complete. Support basic attachments and links; extensive file storage and document editing are out of scope.

## Notifications

- Support in-app/live updates, browser push, and PWA/mobile notifications.
- Support normal, important, urgent, and critical priorities.
- Allow configurable reminders, retry limits, deadlines, and escalation to an authorized supervisor.
- Urgent reminders can repeat until acknowledgment, completion, or expiry, subject to policy and user/device restrictions.
- Track online activity, push reachability, provider-confirmed delivery, views, and responses as distinct states. Do not claim a notification was delivered merely because a user is online.
- Provide resend to selected recipients or everyone still pending.
- Continuous ringing may be an optional high-priority mode where the platform and device allow it; it is not guaranteed.

## Monitoring

Authorized senders and administrators can monitor within their granted scope:

- Audience size and recipient list.
- Delivery attempts and available delivery confirmations.
- Views and acknowledgments.
- Poll votes and form submissions.
- Task and checklist completion.
- Pending recipients and response history.
- Resend and escalation actions.

Support aggregate statistics and individual response access as separate permissions. Preserve communication and response history for accountability.

## Sharing

- Support private, authenticated organization access, and public or restricted read-only links.
- Shared viewers cannot edit or delete communications.
- Published content should be corrected through a new version or follow-up rather than silently rewriting its history.
- Support optional link expiry and access restrictions.

## Core use cases

1. **Distribute a CSE timetable:** Publish an announcement to the CSE audience; track views and optional acknowledgments.
2. **Recruit interdepartmental volunteers:** Publish an event notice to eligible students; collect Available / Not available / Maybe votes; monitor non-responders.
3. **Urgent placement-drive alert:** Target all students tagged as unplaced across selected colleges; send urgent push notifications; repeat reminders until acknowledgment or deadline; escalate pending students to placement staff.
4. **Collect selected-student feedback:** Target specific students; assign a form; track submitted and pending responses; resend to pending recipients.
5. **Assign class work:** Publish a task or checklist to a class; track each student's progress and deadline.
6. **Run student communities:** Let students propose groups; approve them; allow configured open, approval-based, or invitation-only membership; let authorized moderators publish polls and announcements.
7. **Cross-college communication:** Target authorized audiences across multiple colleges without exposing one college's data to another.
8. **Share a notice:** Generate a read-only link for people who only need to view the communication.

## Initial scope

Build the core around identity and membership, scoped tags and audience selection, role grants, communications and actions, notifications, and monitoring.

Do not build attendance, fees, examinations, an LMS, a general-purpose chat system, complex document editing, or large-scale file storage in the initial product.
