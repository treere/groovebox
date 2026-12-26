# Design

## Context

`.step.active` uses `box-shadow: 0 0 12px`; compact gap is 4 px, so glows overlap adjacent
cells. See proposal.md.

## Decisions

- CSS `.grid.compact .step.active, .grid.compact .step.accent,
  .grid.compact .step.active.playing-column { box-shadow: none; }`; active border
  `#ffd0d8`.
- `@media (max-width: 420px)`: `.param-grid` 2 columns; `.shell` padding-bottom 24 px.
- E2E checks computed box-shadow is `none` for active compact step.

## Risks / Trade-offs

- [Less glow on mobile] → active cells remain pink with light border; clearer separation.
