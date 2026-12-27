# Design

## Context

`.synth-step.active` used `box-shadow: 0 0 12px rgba(124,92,255,0.45)`, `.synth-step.accent`
14 px and `.synth-step.active.playing-column` 16 px white glow. See proposal.md.

## Decisions

- Append CSS rule removing outer box-shadow for those three selectors; active border
  `#d6c8ff`; keep `.synth-step.playing-column` inset ring.
- E2E activates first synth step and asserts computed box-shadow is `none`.

## Risks / Trade-offs

- [Less glow on synth] → active cells remain filled purple/white with border.
