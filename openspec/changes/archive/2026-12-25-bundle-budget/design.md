# Design

## Context

No size gate; step-count active used accent pink. See proposal.md.

## Decisions

- Node script sums gzipSync sizes of dist/assets/*.js and *.css; budgets 100 KB/20 KB;
  current 52.7 KB/7.1 KB.
- Add npm script and CI step after `npm run check`.
- CSS override `.step-count.active` uses accent-2 violet/background.

## Risks / Trade-offs

- [Budget too tight for future features] → generous headroom; adjust intentionally.
