# Design

## Context

No empty-state; playhead 1px; no reduced-motion rules. See proposal.md.

## Decisions

- `main.ts`: `emptyState` inserted before drum scroll; `patternIsEmpty` checks drum/synth
  notes; `updateEmptyState` called in syncAll/persist; quick start clears drums and writes
  pattern via setDrumStep then sync/persist/history.
- CSS `.empty-state`, `.quick-start`, 2px playhead inset ring, reduced-motion override.
- E2E checks banner visible, click hides it and active steps > 0.

## Risks / Trade-offs

- [Quick start overwrites drums] → undoable via recordHistory.
- [Empty state hides when synth-only notes exist] → patternIsEmpty checks both.
