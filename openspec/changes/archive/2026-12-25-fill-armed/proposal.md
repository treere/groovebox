# Proposal

## Why

Loops benefit from a simple musical fill on the last beat without editing a second full
pattern per slot.

## What Changes

- Add a persisted **Fill** toggle in the header; when armed, live playback triggers extra
  snare/tom hits over the last 4 steps of the loop.
- Include button in transport group with aria-pressed and active styling; add e2e test.

## Capabilities

### New Capabilities

- `fill-armed`: optional last-beat drum fill.

### Modified Capabilities

None.

## Impact

`src/main.ts`, `src/style.css`, `tests/e2e/app.spec.ts`, README, CHANGELOG. Out of scope:
separate editable fill patterns per slot and export/offline fill rendering.
