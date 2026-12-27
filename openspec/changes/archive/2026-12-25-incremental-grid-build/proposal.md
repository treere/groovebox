# Proposal

## Why

`buildGrids` recreated every drum/synth button on every slot switch, undo/redo, line switch
and similar actions even when the grid structure was unchanged.

## What Changes

- Cache a structure key (steps, compact mode, synth line count, octave, transpose); when
  unchanged, clear playhead and only `syncAll` in place; otherwise rebuild DOM.

## Capabilities

### New Capabilities

- `incremental-grid-build`: reuse grid DOM when structure is unchanged.

### Modified Capabilities

None.

## Impact

`src/main.ts`, CHANGELOG. Out of scope: virtualizing synth grid and incremental cell sync.
