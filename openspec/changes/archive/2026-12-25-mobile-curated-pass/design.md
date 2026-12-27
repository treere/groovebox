# Design

## Context

Landing used `demo.gif` desktop screenshot at all sizes; synth panels toggled
independently. Drag-paint and touch long-press already exist in gridPointer handlers. See
proposal.md.

## Decisions

- Generate portrait screenshot with Playwright at 390×1120, deviceScaleFactor 2; add
  `<picture><source media="(max-width: 560px)" srcset="./demo-mobile.png">`.
- `main.ts`: `synthPanels` list; capture click handler on title collapses others when
  viewport ≤700 and the clicked panel is expanding; set aria-expanded false.
- Tests: currentSrc check after eager load; accordion toggling at 390 px.

## Risks / Trade-offs

- [Preview height] → 1120 portrait shows header + toolbar + first drum rows; hero CSS
  scales width 100%.
- [Desktop multiple panels] → exclusive only under 700 px.
