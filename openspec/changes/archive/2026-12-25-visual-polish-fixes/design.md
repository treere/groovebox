# Design

## Context

`.toolbar`/`.toolbar-group` used `align-items: flex-end`, pushing Swing/Volume down next
to the taller Tempo group; Song mode had no label; Probability label overflowed by 5 px.
See proposal.md.

## Decisions

- CSS: `.toolbar.controls` and `.toolbar-group` use `align-items: flex-start`;
  `.perf-panel .control-label` letter-spacing 0.04em.
- Main: wrap `songMenu` in `.control` with label Arrangement.
- E2E: evaluate label tops and scrollWidth/clientWidth.

## Risks / Trade-offs

- [Top alignment changes vertical rhythm] → controls now align by label; verified e2e.
