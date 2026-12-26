# Design

## Context

Synth lines live in `pattern.lines`; `renderLineTabs` builds `Synth 1..N`, `+ Add`, `Mute`,
`Solo`, `Remove`; `recordHistory` snapshots before edits. See proposal.md.

## Decisions

Add pure `duplicateSynthLine(pattern, lineIndex): SynthLine | null` in `pattern.ts`: deep
copy notes rows, copy waveform/cutoff/octave/decay, reset muted and solo to false, splice
after the source index. In `main.ts` add a `Duplicate` chip (`.synth-tab.synth-duplicate`)
after `+ Add`; handler calls `recordHistory()`, `duplicateSynthLine(pattern, activeLine)`,
increments `activeLine`, then `refreshSynthLineUi()` (which rebuilds tabs/grid and
persists). History snapshots already clone lines, so undo removes the copy.

## Risks / Trade-offs

- [Tab bar grows with another chip] → small chip, wraps via existing flex layout; mobile
  tools column already full width.
