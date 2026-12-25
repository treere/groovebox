# Proposal

## Why

With presets only replacing drums and synth lines keeping their notes, starting from a
blank bar means clearing dozens of cells by hand. A single Clear control (safe because
undo exists) makes the grid quick to reuse.

## What Changes

- A `Clear` chip next to the presets clears every active step in all drum rows and all
  synth lines.
- Settings stay untouched: step count, synth line count/settings, selected line, tempo and
  swing.
- Clearing is one undoable history entry.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `drum-sequencer`: adds the Clear all notes control.

## Impact

`src/pattern.ts` (`clearNotes` helper), `src/main.ts` (Clear chip + history record),
presets row styling. Out of scope: clearing only drums or only the selected line, clearing
synth lines/settings, confirm dialog.
