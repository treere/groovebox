# Design

## Context

Remaining pointer listeners per cell. See proposal.md.

## Decisions

- Delegated handlers replicate previous logic: touch 350 ms long-press, suppress click,
  beginPaint/continuePaint with velocityBrush; pointerover handles desktop drag when
  buttons & 1; synth early-return for already-selected active cell.
- Remove unused `key` variables and per-cell pointer/enter listeners.
- Verified keyboard/slots/note-length/accessibility e2e.

## Risks / Trade-offs

- [Event order pointerdown/click] → same suppressNextClick logic retained.
