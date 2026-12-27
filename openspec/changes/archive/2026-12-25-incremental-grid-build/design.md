# Design

## Context

Every `buildGrids` call cleared `innerHTML` and recreated hundreds of nodes. See
proposal.md.

## Decisions

- `lastGridStructureKey` string of steps/compact/line count/octave/transpose; on match,
  remove playing-column from highlighted column, set highlightedStep=-1, call syncAll and
  return.
- Existing event handlers read `currentLine()` dynamically, so reused cells remain valid.
- E2E slot/undo/line/navigation tests verify behaviour.

## Risks / Trade-offs

- [Missed structural dependency] → key covers all data rendered into static labels/layout.
