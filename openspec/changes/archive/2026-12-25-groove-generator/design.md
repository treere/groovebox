# Design

## Context

Pattern rows are boolean arrays sized by the current step count; selected line is
`activeLine`; history snapshots wrap every edit. See proposal.md.

## Decisions

Add pure `randomizeGroove(pattern, lineIndex)` in `pattern.ts`. Clear all drum rows, then
for each step:
- kick on `step % 4 === 0`;
- snare on `step % 8 === 4`;
- clap with 35% chance on `step % 4 === 2`;
- closed hat on even steps, 35% chance on odd steps;
- open hat with 60% chance on `step % 8 === 7`;
- tom 20% chance on `step % 4 === 3`;
- rim 30% chance on `step % 8 === 3` or `step % 8 === 7`;
- cowbell 8% chance on `step % 4 === 0`.
Clear the selected line's notes and set one note at relative positions 0, 2, 4, 6 (those
within steps) using random pitch indices from `{0, 3, 5, 7, 10}` (C minor pentatonic shape)
guarded by `pos < row.length`.

`main.ts` adds a `Random` chip (`.preset.random-button`) in the presets row: handler calls
`recordHistory()`, `randomizeGroove(pattern, activeLine)`, `syncAll()`, `persist()`; no
previews.

## Risks / Trade-offs

- [Random output can be dense] → rules keep kick/snare on the grid and limit ornaments with
  fixed probabilities; Undo is one click away.
- [Riff can start on empty steps on 8-step patterns] → motif positions filtered to `< steps`.
