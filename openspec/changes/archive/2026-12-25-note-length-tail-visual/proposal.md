# Proposal

## Why

Tiny numeric note-length badges (2/4/½) were hard to read; users could not see how far a
note sustained across the grid.

## What Changes

- Paint duration as a bottom bar on the active synth cell (half-width for ½ step) and
  highlight covered following cells as `note-tail` with `note-tail-last` on the final cell.
- Compute tails in syncSynthCell from previous notes; resync ±4 steps on note edits via
  syncSynthRowAround; remove numeric ::after text; keep data-note-length and aria labels.

## Capabilities

### New Capabilities

- `note-length-tail-visual`: duration bars and tail cells.

### Modified Capabilities

None.

## Impact

`src/main.ts`, `src/style.css`, `tests/e2e/app.spec.ts`, CHANGELOG. Out of scope: drag
resize handles.
