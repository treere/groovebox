# Proposal

## Why

Pointerdown/pointerenter listeners remained per grid cell, keeping hundreds of closures
after click/keydown delegation.

## What Changes

- Delegate pointerdown and pointerover (desktop drag) on drumGrid/synthGrid using
  `closest('.step')` + data attributes; remove per-cell pointer listeners and unused key
  variables.

## Capabilities

### New Capabilities

- `grid-pointer-delegation`: fully delegated grid pointer handling.

### Modified Capabilities

None.

## Impact

`src/main.ts`, CHANGELOG. Out of scope: pointer capture edge cases, virtualization.
