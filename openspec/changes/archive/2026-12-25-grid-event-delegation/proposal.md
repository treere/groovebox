# Proposal

## Why

Each grid cell registered its own click and keydown listeners, creating hundreds of
closures per rebuild.

## What Changes

- Delegate click/keydown on `drumGrid` and `synthGrid` via closest('.step') and data
  attributes; remove per-cell click/keydown listeners (pointer handlers stay per-cell for
  drag/long-press closure state).

## Capabilities

### New Capabilities

- `grid-event-delegation`: delegated grid click/keyboard handling.

### Modified Capabilities

None.

## Impact

`src/main.ts`, CHANGELOG. Out of scope: pointerdown/pointerenter delegation.
