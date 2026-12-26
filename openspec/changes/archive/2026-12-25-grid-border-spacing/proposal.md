# Proposal

## Why

In the compact mobile drum grid the 2 px gap made adjacent 1 px cell borders look
overlapped/double.

## What Changes

- Restore the compact grid gap to 4 px on mobile (same as base compact rule) while keeping
  44 px cell height and no horizontal overflow.

## Capabilities

### New Capabilities

- `grid-border-spacing`: compact grid cell spacing.

### Modified Capabilities

None.

## Impact

`src/style.css`, CHANGELOG. Out of scope: desktop grid gap.
