# Proposal

## Why

Grid rebuilds appended hundreds of cells one by one to grids already in the document,
triggering incremental layout work.

## What Changes

- Build drum and synth rows/cells into `DocumentFragment`s and append each fragment once
  before `syncAll`.

## Capabilities

### New Capabilities

- `grid-fragment-batching`: batched grid DOM insertion.

### Modified Capabilities

None.

## Impact

`src/main.ts`, CHANGELOG. Out of scope: virtualization, event delegation.
