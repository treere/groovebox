# Proposal

## Why

On the synth piano roll active cells use a 12–16 px outer glow that spills into adjacent
cells, looking like overlapping margins; the earlier fix only covered the compact drum
grid.

## What Changes

- Remove outer box-shadow from `.synth-step.active`, `.synth-step.accent` and
  `.synth-step.active.playing-column`; keep the inset playhead ring; use a light active
  border.

## Capabilities

### New Capabilities

- `synth-grid-glow-fix`: no outer glow on synth piano-roll active cells.

### Modified Capabilities

None.

## Impact

`src/style.css`, `tests/e2e/app.spec.ts`, CHANGELOG. Out of scope: drum desktop glow.
