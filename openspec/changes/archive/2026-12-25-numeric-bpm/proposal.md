# Proposal

## Why

A slider is imprecise when the user knows the tempo. A numeric field next to the BPM
readout makes exact entry quick on desktop and phone.

## What Changes

- Tempo group gains a numeric input (40–240, step 1) kept in sync with the slider, the
  readout, Tap tempo and saved session.
- Out-of-range values clamp to 40–240 on commit; empty/invalid input keeps the last tempo.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `drum-sequencer`: numeric tempo entry alongside the slider.

## Impact

`src/main.ts` (numeric input, shared `setBpm`), `src/style.css` (input style). Out of
scope: time signature changes, tempo changes/automation.
