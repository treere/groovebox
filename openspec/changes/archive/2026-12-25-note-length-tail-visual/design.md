# Design

## Context

CSS ::after displayed data-note-length/½ over cells. See proposal.md.

## Decisions

- syncSynthCell scans up to 4 previous steps on same pitch to derive tail coverage; adds
  note-tail / note-tail-last.
- syncSynthRowAround(pitch, step) resyncs ±4 cells when notes/lengths change.
- CSS ::before draws bars; ::after content removed; tests assert tail classes + persistence.

## Risks / Trade-offs

- [Overlapping long notes on same pitch] → active cells take precedence; nearest previous
  note determines tail.
