# Design

## Context

Only `slot-row.png` existed. See proposal.md.

## Decisions

- Add `mobile-grid.png` (maxDiffPixelRatio 0.03) and `slot-row-light.png` (0.02) using
  toHaveScreenshot with animations disabled; light test clicks Theme first.
- Generate baselines locally on chromium-linux via `--update-snapshots`.

## Risks / Trade-offs

- [Cross-runner font differences] → chromium-linux PNGs; existing baseline pattern works.
