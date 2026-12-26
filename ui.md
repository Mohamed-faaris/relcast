# Relcast UI Guidelines

## Purpose

Relcast should feel like a fast, focused workspace rather than a conventional college ERP portal. Its interface should be calm, compact, responsive, and predictable. Users should be able to understand what needs attention, act on it, and inspect its status without navigating through unnecessary screens.

These guidelines adapt general interface principles observed in the open-source T3 Code project to Relcast's communication, tasks, groups, and notification workflows. They are not a copy of T3 Code's source, branding, assets, or product-specific UI.

Reference material:
- T3 Code repository: https://github.com/pingdotgg/t3code
- T3 Code UI guidance: https://github.com/pingdotgg/t3code/blob/main/docs/internals/web-ui.md
- T3 Code contributor guidance: https://github.com/pingdotgg/t3code/blob/main/AGENTS.md

## 1. Product feel

- Workspace-first: persistent navigation, a clear current context, and focused content.
- Quiet by default: reserve strong color and motion for meaningful status or urgent attention.
- Dense, not cramped: show useful information without oversized cards or excessive whitespace.
- Fast: navigation and common actions should feel immediate; avoid decorative animations and expensive rendering.
- Consistent: shared controls own their appearance and behavior.
- Responsive: web and mobile are first-class clients, not desktop layouts squeezed onto a phone.

Do not imitate T3 Code's coding-agent concepts, terminology, branding, icons, or exact screen layouts. Translate only the useful interaction principles into Relcast's domain.

## 2. Visual direction

### Color

Use a neutral, low-saturation foundation. Prefer near-black/charcoal surfaces in dark mode and warm neutral surfaces in light mode. Avoid making blue the default accent.

Use semantic color sparingly:
- Neutral: ordinary content and inactive states.
- Green: completed, successful, acknowledged.
- Amber: pending, needs attention, approaching deadline.
- Red: failed, blocked, critical, overdue.
- Accent: primary action, selected navigation, focused controls.

Never communicate a state by color alone. Pair color with text, an icon, or another visible cue.

### Surfaces and borders

- Prefer subtle surface separation over nested cards.
- Use borders to define regions, not decorate every element.
- Keep elevation restrained and consistent.
- Use overlays for temporary focused work: dialogs, sheets, menus, and command surfaces.
- Avoid excessive blur, glass effects, gradients, and heavy shadows.

### Typography

- Use a clear type scale with restrained differences between headings and body text.
- Keep labels and metadata readable; do not solve density by making everything tiny.
- Use tabular numerals for counts, timestamps, and statistics where alignment matters.
- Truncate long titles only when the full value remains accessible through a detail view or tooltip.
- Use sentence case for labels and actions.

### Spacing and shape

- Use a consistent spacing scale.
- Align content to shared edges and predictable columns.
- Prefer modest corner radii; avoid making every control a pill.
- Keep touch targets comfortably large on mobile.
- Dense tables and lists may use tighter row spacing on desktop, but must remain readable and operable.

## 3. Application shell

### Web

Use a persistent workspace shell:
- A compact primary sidebar for global destinations.
- A contextual header showing the current page, organization or scope, and relevant actions.
- A main content region that owns the page's primary task.
- Optional contextual panels for details, filters, or activity when they materially help the current workflow.

The sidebar should not become a second dashboard. Keep top-level destinations limited to the main product areas:
- Inbox
- Tasks
- Groups
- People
- Activity
- Settings

Organization and scope selection should be visible and easy to change. Do not make users infer which college, department, class, or group they are currently viewing.

On narrow screens, collapse the sidebar into a navigation drawer or compact navigation bar. Preserve the current scope and the most important action.

### Mobile

The mobile application should prioritize:
- Inbox and urgent communications.
- Tasks requiring a response.
- Quick actions such as acknowledge, vote, and mark complete.
- Notification and task detail.
- Group and organization navigation.

Use native-feeling navigation, safe-area insets, keyboard-aware forms, and bottom sheets where appropriate. Avoid desktop sidebars, hover-only actions, and dense multi-column layouts on phones.

Mobile and web should share domain behavior, terminology, validation, and visual tokens. They do not need identical layouts.

## 4. Page composition

- Every page has one clear primary purpose.
- Place the page title and essential actions in a predictable header.
- Keep filters close to the list they affect.
- Prefer a useful list with clear row hierarchy over a grid of decorative cards.
- Use detail panels or sheets for secondary information when that avoids unnecessary route changes.
- Empty states should explain what belongs here and, when permitted, offer the next useful action.
- Loading states should preserve layout to avoid content jumping.
- Error states should explain what failed and provide a retry or recovery path.
- Avoid large introductory banners after the user already understands the product.

## 5. Relcast interaction patterns

### Inbox and communications

A communication row should make these facts easy to scan:
- Title and short preview.
- Sender or issuing group.
- Audience or scope when useful.
- Publication time and deadline.
- Urgency and response requirement.
- Current user state: unread, read, pending action, completed, or expired.

Urgent items may be visually prominent, but urgency must be explicit and meaningful. Do not make the entire inbox visually urgent.

Communication detail should separate the message from its actions. A user should immediately understand whether they need to read, acknowledge, vote, fill a form, or complete a checklist.

### Tasks and checklists

- Show ownership, due date, and progress together.
- Make completion a direct action.
- Distinguish personal tasks from tasks assigned to a group or audience.
- Keep completed items inspectable.
- Confirm destructive or irreversible actions; do not add confirmation dialogs to routine actions.

### Polls and forms

- Keep questions and options visually distinct.
- Show submission state and whether edits are allowed.
- Prevent accidental duplicate submissions.
- Display aggregate results only when the communication's visibility rules permit it.
- Make required fields and validation errors clear at the point of entry.

### Groups and tags

- Make group membership and tag assignment understandable without exposing implementation details.
- Distinguish joinable groups, approval-required groups, and assigned groups.
- Show why access is unavailable and who can approve a request.
- Avoid presenting tags as decorative chips when they imply permissions or audience membership.

### Monitoring and delivery status

Separate these states:
- Targeted: included in the audience snapshot.
- Queued: waiting for delivery processing.
- Provider accepted: push provider accepted the request.
- Device received: supported client reported receipt.
- Opened: user opened the communication.
- Acknowledged/responded: user completed the required action.
- Failed/expired: delivery or response did not complete.

Do not label provider acceptance as "delivered" or treat an online device as proof that a notification was seen. Statistics should disclose their denominator and the meaning of each state.

## 6. Component system

Build a small shared UI system before creating many feature-specific controls.

Shared primitives should include:
- Button
- Icon button
- Text field and textarea
- Select and combobox
- Checkbox, radio, and switch
- Tabs
- Badge and status indicator
- Avatar
- Menu and popover
- Dialog and confirmation dialog
- Sheet / bottom sheet
- Tooltip
- Toast / inline alert
- Skeleton
- Empty state
- List row
- Page header

Each shared primitive owns its visual treatment, accessibility behavior, and supported variants. Feature components compose these primitives rather than recreating their markup and styling.

Do not style a raw button, input, select, or textarea to imitate a shared component. Use the shared primitive. If a generic primitive needs another appearance, add a named variant to that primitive. If the appearance is specific to one feature, keep it in that feature component.

Prefer composition through small slots when a component has multiple independently styled regions. The root component should own shared state and variants; slots should own their own layout and styling. Avoid giant components with many unrelated boolean props.

## 7. Styling rules

- Use the project's chosen utility-class system for component-level styling.
- Keep global CSS limited to resets, design tokens, typography defaults, app-wide themes, and browser/platform behavior that cannot be expressed locally.
- Do not use inline style objects for static values that belong in classes or tokens.
- Runtime-computed dimensions and values are acceptable when they are genuinely dynamic.
- Use theme tokens for color, spacing, radius, typography, and elevation.
- Support dark and light themes from the beginning; do not hardcode one theme into feature components.
- Keep component variants explicit and named.
- Avoid one-off CSS values when an existing token or primitive fits.

The exact styling library can be selected during implementation. These rules do not require copying T3 Code's styling stack.

## 8. Accessibility and input behavior

- All interactive controls must be keyboard accessible on web.
- Provide visible focus states.
- Use semantic headings, landmarks, labels, and buttons.
- Do not use clickable div elements when a button or link is appropriate.
- Provide accessible names for icon-only controls.
- Respect reduced-motion preferences.
- Keep contrast sufficient in both themes.
- Do not rely on hover for essential actions.
- Support screen readers for validation, notification state, and dynamic updates.
- On mobile, use appropriate touch targets and avoid controls too close to system gestures.

## 9. Motion and performance

- Motion should explain state changes, navigation, or hierarchy.
- Prefer short, restrained transitions.
- Avoid continuous animations, pulsing backgrounds, and effects that repaint constantly.
- Do not animate large lists or layout dimensions without a clear reason.
- Use virtualization only when list size and profiling justify it.
- Keep notification counts and activity lists bounded and paginated.
- Avoid rendering the entire application when a small region changes.
- Preserve scroll position and avoid layout shifts during loading and refresh.
- Respect reduced-motion settings.

## 10. Responsive behavior

Design around content and interaction needs rather than a list of device models.

- Wide screens: persistent sidebar, main list/content, optional detail panel.
- Medium screens: collapsible sidebar and one primary content column.
- Small screens: one primary column, compact navigation, sheets for secondary tasks.
- Forms: one column on mobile; use multiple columns only when it improves scanning on larger screens.
- Tables: provide a deliberate compact representation or horizontal scrolling; never silently hide important data.
- Long actions and labels must wrap or truncate safely without overlapping controls.

## 11. State design

Every data-driven component should consider:
- Initial loading.
- Background refetching.
- Empty data.
- Partial data.
- Permission denied.
- Network failure.
- Expired session.
- Mutation pending.
- Mutation success.
- Mutation failure.
- Offline or reconnecting state where relevant.

Optimistic updates are appropriate only when the operation is reversible or has a reliable rollback. For voting, acknowledgments, and task completion, prevent duplicate submissions and reconcile the server response.

## 12. UI architecture

Keep the UI separated by product feature and shared primitives:

    apps/client-web/src/
    ├── app/
    ├── components/
    │   ├── ui/                 Shared primitives
    │   └── layout/             App shell and navigation
    ├── features/
    │   ├── inbox/
    │   ├── communications/
    │   ├── tasks/
    │   ├── groups/
    │   ├── people/
    │   └── settings/
    ├── lib/
    └── styles/

    apps/client-mobile/src/
    ├── app/
    ├── components/
    ├── features/
    ├── navigation/
    └── lib/

Web and mobile may have different presentation components. Share contracts, API behavior, domain rules, and small presentation primitives only when they genuinely fit both platforms. Do not force a web component into a native-feeling mobile interaction.

## 13. Implementation rules

1. Inspect existing shared primitives before creating a new one.
2. Prefer extending a primitive with a clear variant over duplicating its styling.
3. Keep feature-specific composition inside the feature.
4. Keep page components focused on composition and data flow.
5. Keep permission decisions enforced by the server; UI visibility is not authorization.
6. Every state-changing action needs pending, success, and failure behavior.
7. Every filter, menu, sheet, and dialog must have a clear dismissal or reset path.
8. Avoid adding dependencies for a component that can be implemented with the existing stack.
9. Do not introduce animation or abstraction without a concrete user benefit.
10. Test important screens at desktop and mobile widths, including loading, empty, error, and permission-denied states.

## 14. Design references

T3 Code is the primary interaction and visual-quality reference for this direction:
- Repository and license: https://github.com/pingdotgg/t3code
- UI implementation guidance: https://github.com/pingdotgg/t3code/blob/main/docs/internals/web-ui.md
- Project-wide interface and engineering principles: https://github.com/pingdotgg/t3code/blob/main/AGENTS.md

Relcast must retain its own identity and adapt these principles to student communications, tasks, groups, and notifications. Do not copy T3 Code's source files, brand assets, product copy, or exact proprietary-looking compositions.
