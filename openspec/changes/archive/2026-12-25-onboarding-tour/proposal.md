# Proposal

## Why

New users face a dense studio with no first-run guidance; the shortcuts panel is for
keyboard users, not a guided start.

## What Changes

- Add a first-run 3-step spotlight tour: drum grid, Play, Examples select; Skip/Done
  buttons, progress, Escape/backdrop?; persists `groovebox/tour-done`, auto-starts after
  350 ms only when not done.
- Add Replay tour in the `?` shortcuts panel; add e2e test with a beforeEach test setup
  hiding the tour for unrelated tests.

## Capabilities

### New Capabilities

- `onboarding-tour`: first-run spotlight tour and replay.

### Modified Capabilities

None.

## Impact

`src/main.ts`, `src/style.css`, `tests/e2e/app.spec.ts`, README, CHANGELOG. Out of scope:
per-feature tours and tooltip bubbles on every control.
