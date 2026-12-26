# Proposal

## Why

Synth panels take a lot of vertical space and on mobile the drum grid requires horizontal
scrolling to reach steps 9–16.

## What Changes

- Make Tone/Shape/Mod/FX panels collapsible via their title button (aria-expanded).
- Add a compact 8-column drum grid mode: on ≤700 px it defaults on, wrapping steps into
  rows of 8 with full-width voice labels; toggle with the 8×2 button and persist.
- Hide the swipe hint in compact mode; keep 40 px cells in wide mode.

## Capabilities

### New Capabilities

- `collapsible-panels-and-mobile-grid`: collapsible synth panels and compact mobile grid.

### Modified Capabilities

None.

## Impact

`src/ui.ts`, `src/main.ts`, `src/style.css`, tests/e2e, README, CHANGELOG, backlog.
Out of scope: compact synth grid, per-panel persisted collapse state.
