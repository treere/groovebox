# Design

## Context

Header contained both top row and toolbar; top row was inside header so `position: sticky`
stopped at header's bottom. Mobile grid cells were 36 px and no scroll hint existed. See
proposal.md.

## Decisions

- Structure: move `.top-row` to be a direct child of `.shell` (before `<header>`), so the
  sticky constraint is the full page; `.header` now only wraps the toolbar.
- CSS ≤700 px: top row `flex-wrap: nowrap; overflow-x: auto;` with hidden scrollbar,
  backdrop blur, shadow, `scroll-padding-top: 72px` on `html` and `scroll-margin-top` on
  sections; Play 44 px; history buttons 38 px; selects/inputs 40 px; steps 40 px; synth
  steps 36 px; slider width 92 px; grid min-width 760 px.
- Scroll hints: `.scroll-hint` elements after each `.grid-scroll` (hidden on desktop,
  shown ≤700 px with violet pill styling).
- E2E: mobile test asserts no horizontal overflow, top row height ≤70, sticky top 0 after
  scroll, step width ≥40 and hint computed display not none.
- Visual baseline for slot row unchanged (hidden text, desktop viewport).

## Risks / Trade-offs

- [Horizontal scroll inside sticky top row] → scrollbar hidden but swipe/touch scroll works;
  all actions remain reachable.
- [Tall page still ~2.5k px] → Synth remains below Drums; acceptable for a full studio UI,
  transport stays visible.
