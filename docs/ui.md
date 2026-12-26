# Relcast UI Rules

## Design direction
- Build a calm, compact workspace—not a traditional college ERP.
- Prefer clear hierarchy and useful density over oversized cards and empty space.
- Use neutral surfaces, restrained borders, subtle elevation, and modest radii.
- Avoid default blue accents, gradients, glass effects, glows, and decorative animation.
- Support light and dark themes through shared design tokens.
- Use a consistent spacing scale (4px rhythm), typography scale, and icon system.

## Layout
- Keep navigation, current organization/scope, page title, and primary actions predictable.
- Keep one primary task per page.
- Prefer structured lists and tables over decorative card grids.
- Keep filters beside the content they control.
- Use detail panels or sheets for secondary work when they avoid unnecessary navigation.
- Show the active college, department, class, or group context clearly.
- On mobile, use compact navigation, one-column layouts, safe-area insets, and keyboard-aware forms.

## Components
- Reuse existing shared components before creating new ones.
- Shared primitives own styling, accessibility, and named variants.
- Compose feature UI from primitives; do not duplicate button, input, menu, dialog, or status styling.
- Follow the closest existing screen/component as the implementation example.
- Use canonical icons consistently; do not invent different icons for the same concept.
- Keep components focused. Avoid large components with many unrelated boolean props.
- Put static styling in tokens/classes, not inline style objects.

## Interaction
- Every visible affordance must perform its apparent action.
- Use buttons for actions and links for navigation.
- Provide keyboard navigation, visible focus, accessible names, and reduced-motion support.
- Do not make essential actions hover-only.
- Use confirmation only for destructive or irreversible actions.
- Keep menus, dialogs, and sheets easy to dismiss with a clear escape path.
- Provide pending, success, and failure feedback for every mutation.
- Prevent duplicate submissions and reconcile state with server responses.

## Relcast patterns
- Inbox rows show title, sender, scope, time/deadline, urgency, and the recipient's response state.
- Communication details clearly separate message content from required actions: acknowledge, vote, form, or checklist.
- Tasks show owner, due date, and progress together.
- Groups distinguish open joining, approval-required joining, and assigned membership.
- Do not present permission-bearing tags as decorative labels.
- Distinguish targeted, queued, provider-accepted, device-received, opened, responded, failed, and expired states. Never claim provider acceptance proves delivery or reading.
- Show monitoring statistics with clear labels and denominators.
- Enforce permissions on the server; hiding a control in the UI is not authorization.

## Data states
Design for loading, background refresh, empty, partial, permission-denied, offline, error, expired-session, mutation-pending, success, and failure states.
- Preserve layout during loading; avoid jumps and flashes.
- Empty states explain what belongs there and offer the next permitted action.
- Errors explain what failed and provide a recovery action.
- Keep lists paginated or bounded. Add virtualization only when profiling justifies it.
- Preserve scroll position during refresh where possible.

## Responsive quality
- Verify wide, medium, and narrow layouts.
- Never silently hide important table data; use a deliberate compact layout or horizontal scrolling.
- Keep mobile touch targets usable and avoid hover-dependent behavior.
- Web and mobile may use different layouts, but must share terminology, domain rules, validation, and tokens.

## Agent workflow
1. Read this file and inspect the nearest existing implementation before editing UI.
2. Reuse the project's components, tokens, utilities, and patterns. Search before adding dependencies or new abstractions.
3. Match sibling screens unless this file explicitly sets a better rule.
4. Do not hardcode colors, spacing, radii, typography, or arbitrary icon choices when tokens/components exist.
5. Make the smallest coherent change. Fix the underlying shared component when the defect is shared; do not patch symptoms with local overrides.
6. Test the real page—not just an isolated component—in light and dark themes and relevant states.
7. Check keyboard access, responsive behavior, loading, empty, error, and permission-denied states.
8. Follow local repository conventions and run the relevant checks. Do not claim a check passed unless it was run.

## Inspiration
Use these projects as references for principles, not as code or visual templates:
- T3 Code: https://github.com/pingdotgg/t3code
- Twenty: https://github.com/twentyhq/twenty
- Twenty product design rules: https://github.com/twentyhq/twenty/blob/main/DESIGN.md
- Twenty coding-agent rules: https://github.com/twentyhq/twenty/blob/main/CLAUDE.md
- Cal.com: https://github.com/calcom/cal.com
- Cal.com agent guidance: https://github.com/calcom/cal.com/blob/main/AGENTS.md

Keep Relcast's own identity. Adapt useful ideas such as design-token discipline, component reuse, consistent record/table patterns, predictable forms and settings, keyboard-first actions, and explicit agent instructions. Do not copy source code, logos, product copy, or exact proprietary compositions.
