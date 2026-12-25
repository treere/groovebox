# Proposal

## Why

On a phone the 16- and 32-step grids scroll horizontally, and scrolling to later steps
also scrolls the instrument and pitch labels out of view: the user loses track of which
row is which. That is the main readability problem left in the grid.

## What Changes

- Row labels of both drum and synth grids stick to the left edge of their scroll
  container while the steps scroll, keeping row names and pitch names visible.
- The label cell keeps the panel background so scrolled cells pass underneath cleanly.
- No markup, data or behaviour changes.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `drum-sequencer`: row labels remain visible while the grid scrolls horizontally.

## Impact

`src/style.css` only. Out of scope: sticky step numbers, frozen label column on desktop,
touch scrolling mechanics.
