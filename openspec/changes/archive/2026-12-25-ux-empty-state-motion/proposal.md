# Proposal

## Why

An empty studio offers no starting point, and motion/playhead feedback could be clearer
and safer.

## What Changes

- Show an empty-state banner when the pattern has no drums/synth notes, with a one-tap
  Four-on-the-floor quick-start groove (kick/hats/snare, undoable).
- Strengthen playhead inset ring; respect `prefers-reduced-motion` globally.
- Add e2e test.

## Capabilities

### New Capabilities

- `ux-empty-state-motion`: empty-grid quick start and motion/playhead polish.

### Modified Capabilities

None.

## Impact

`src/main.ts`, `src/style.css`, tests, README, CHANGELOG. Out of scope: color-token
audit/icons and advanced-area redesign.
