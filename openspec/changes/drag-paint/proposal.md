# Proposal

## Why

Placing a hi-hat roll or a melody means many individual clicks. Drawing across the grid
with the mouse/pen — the standard gesture in every drum machine — makes filling runs of
steps fast, while keeping touch scrolling intact.

## What Changes

- Pressing on a cell with mouse or pen sets it to the opposite of its current state;
  dragging across further cells applies that same state to every entered cell, in both
  drum and synth grids.
- The whole drag gesture records a single undo entry and previews newly activated cells.
- Touch taps stay single-cell toggles; touch drags still scroll the grid horizontally and
  never paint.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `drum-sequencer`: grid cells support drag painting with mouse/pen.

## Impact

`src/main.ts` (pointer handlers and paint session replacing per-cell click toggles),
`src/style.css` (cursor hint if needed). Out of scope: touch drag painting, rectangle
selection, painting across different synth lines.
