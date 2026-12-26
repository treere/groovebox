# Proposal

## Why

At 390 px the transport scrolled away, touch targets were 30–36 px, the step grid showed
only ~7 columns with no affordance, and the global toolbar consumed too much height.

## What Changes

- Make the top row a sticky, compact, horizontally scrollable bar on ≤700 px with shadow
  and scroll padding for anchor/focus.
- Raise tap targets: Play 44 px, secondary buttons/selects 38–40 px, step cells 40 px and
  synth cells 36 px; compact toolbar spacing/slider widths.
- Add explicit swipe hints under drum/synth grids and keep labels/column numbers readable.

## Capabilities

### New Capabilities

- `mobile-layout`: responsive mobile layout rules.

### Modified Capabilities

None.

## Impact

`src/style.css`, `src/main.ts` (sticky parent structure + scroll hints), `tests/e2e`,
README, CHANGELOG. Out of scope: alternate 8-column grid layout, PWA install prompt.
