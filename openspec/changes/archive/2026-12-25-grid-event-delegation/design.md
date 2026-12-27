# Design

## Context

Per-cell click/keydown closures duplicated logic. See proposal.md.

## Decisions

- `cellFromEvent` finds `.step`; drumGrid/synthGrid listeners read data attributes and
  call handleDrumKey/handleSynthKey or recordHistory + setDrumCell/setSynthCell.
- Remove cell.addEventListener click/keydown in buildGrids.
- Verified keyboard nav, slots, visual, note-length and chain tests.

## Risks / Trade-offs

- [Event target inside button] → closest('.step') handles descendants.
