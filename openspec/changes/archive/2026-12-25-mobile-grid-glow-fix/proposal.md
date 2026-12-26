# Proposal

## Why

On mobile compact grids, active step box-shadow glows spill into the 4 px gaps and over
neighbouring cells, making selected kicks look like their margins overlap.

## What Changes

- Remove outer box-shadow glow from active/accent/playing active cells in `.grid.compact`.
- Use a light active border instead; keep the inset playhead ring.
- Use a 2-column synth parameter grid on ≤420 px and add bottom padding on mobile.

## Capabilities

### New Capabilities

- `mobile-grid-glow-fix`: compact grid active styling and narrow-phone synth layout.

### Modified Capabilities

None.

## Impact

`src/style.css`, `tests/e2e/app.spec.ts`, CHANGELOG. Out of scope: desktop glow styling.
