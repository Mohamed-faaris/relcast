# Relcast UI Rules

## Design direction
- Build a calm, compact workspace—not a traditional college ERP.
- Prefer clear hierarchy and useful density over oversized cards and empty space.
- Use neutral surfaces, restrained borders, subtle elevation, and modest radii.
- Avoid default blue accents, gradients, glass effects, glows, and decorative animation.
- Light mode is the default and design baseline. Dark mode must be fully supported, not added later.
- Use one shared design system across web and mobile wherever the platform allows.

## Shared configuration and theming
- Keep UI configuration in one project-level `components.json`, following the shadcn/ui configuration approach.
- Keep design tokens in one canonical global theme file (for example, `packages/ui/src/styles/globals.css`); do not define competing token sets in individual apps.
- Use semantic CSS variables for all colors and common visual values. Components must consume tokens, never hardcode palette values.
- Define light values in `:root`; define dark overrides under `.dark`. Light mode is the default when no theme class is present.
- Use semantic token pairs such as `background/foreground`, `card/card-foreground`, `popover/popover-foreground`, `primary/primary-foreground`, `secondary/secondary-foreground`, `muted/muted-foreground`, `accent/accent-foreground`, `destructive/destructive-foreground`, `border`, `input`, and `ring`.
- Centralize typography, font families, font sizes, spacing scale, radii, shadows, control heights, and motion durations as shared tokens too.
- Map tokens to Tailwind utilities (for example, `bg-background`, `text-foreground`, `border-border`). Components should use semantic utilities rather than raw color classes.
- A theme change should require editing the central token file, not individual components.
- Use a single theme provider or root theme class to switch light/dark mode. Persist the user's selection and respect system preference when no explicit choice exists.
- Keep the token names and meaning stable across web and mobile. Platform-specific styling may adapt the values, but must not invent a separate visual language.

## Component architecture
- Follow the shadcn/ui model: components are source code owned by this repository, copied/created locally, readable, editable, and easy to replace.
- Do not treat the component library as a black-box dependency. Prefer local components built on accessible primitives.
- Keep shared primitives in a common UI package (for example, `packages/ui`) and expose stable imports to both clients.
- Organize components by purpose: `ui/` for primitives, `composites/` for reusable combinations, and feature folders for Relcast-specific patterns.
- Keep a consistent API and variants for Button, Input, Select, Dialog, Sheet, Tabs, Badge, Avatar, Table, and other shared controls.
- Use composition and named variants rather than feature-specific copies or large collections of boolean props.
- Use accessible, unstyled primitives for complex behavior where useful; own the visual layer in Relcast.
- Keep platform-specific behavior behind small adapters. Share components when behavior and layout genuinely match; use separate web/mobile presentation when native interaction differs.
- Components must remain compatible with the project's React, TypeScript, Tailwind, and accessibility conventions. Do not introduce incompatible styling or primitive libraries in isolated features.
- Before adding a component, check the shared UI package and existing shadcn-compatible components. Extend or compose existing components first.

## Layout
- Keep navigation, current organization/scope, page title, and primary actions predictable.
- Keep one primary task per page.
- Prefer structured lists and tables over decorative card grids.
- Keep filters beside the content they control.
- Use detail panels or sheets for secondary work when they avoid unnecessary navigation.
- Show the active college, department, class, or group context clearly.
- On mobile, use compact navigation, one-column layouts, safe-area insets, and keyboard-aware forms.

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
- Web and mobile may use different layouts, but must share terminology, domain rules, validation, components where appropriate, and design tokens.

## Agent workflow
1. Read this file and inspect the nearest existing implementation before editing UI.
2. Inspect `components.json`, the shared theme file, and the shared UI package before changing styles or adding components.
3. Reuse the project's components, tokens, utilities, and patterns. Search before adding dependencies or new abstractions.
4. Match sibling screens unless this file explicitly sets a better rule.
5. Never hardcode colors, spacing, radii, typography, shadows, or control dimensions when shared tokens exist.
6. Make the smallest coherent change. Fix the underlying shared component when the defect is shared; do not patch symptoms with local overrides.
7. Test the real page—not just an isolated component—in light and dark themes and relevant states.
8. Check keyboard access, responsive behavior, loading, empty, error, and permission-denied states.
9. Follow local repository conventions and run the relevant checks. Do not claim a check passed unless it was run.

## Inspiration
Use these projects as references for principles, not as code or visual templates:
- shadcn/ui theming: https://ui.shadcn.com/docs/theming
- shadcn/ui project configuration: https://ui.shadcn.com/docs/components-json
- shadcn/ui component model: https://ui.shadcn.com/docs/installation/manual
- T3 Code: https://github.com/pingdotgg/t3code
- Twenty: https://github.com/twentyhq/twenty
- Twenty product design rules: https://github.com/twentyhq/twenty/blob/main/DESIGN.md
- Twenty coding-agent rules: https://github.com/twentyhq/twenty/blob/main/CLAUDE.md
- Cal.com: https://github.com/calcom/cal.com
- Cal.com agent guidance: https://github.com/calcom/cal.com/blob/main/AGENTS.md

Keep Relcast's own identity. Adapt useful ideas such as editable local components, semantic CSS variables, a centralized theme, consistent record/table patterns, predictable forms and settings, keyboard-first actions, and explicit agent instructions. Do not copy source code, logos, product copy, or exact proprietary compositions.
