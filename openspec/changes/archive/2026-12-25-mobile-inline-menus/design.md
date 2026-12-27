# Design

## Context

`.drum-mix-panel` min-width 520 px and absolute right:0 caused x=-455 at 390 px; fixed
panels inside `.top-row` were positioned relative to its backdrop-filter/mask containing
block. See proposal.md.

## Decisions

- `main.ts` delegated capture `toggle` listener closes other `details.menu` when one opens.
- Mobile CSS: `.menu-panel` fixed viewport-fitted for session; non-session open details flex
  100% with static full-width panel; `:has(> details.menu[open])` makes toolbar controls
  full width; compact mix/sound row columns.
- Remove mobile `.top-row` backdrop-filter/mask so fixed session panel uses viewport.
- E2E opens Mix, Sound, Samples, Perf, Song, Session and asserts horizontal fit.

## Risks / Trade-offs

- [Inline panels push content down] → one menu open at a time; intended.
- [No top-row scroll fade] → removed mask; scroll still works.
