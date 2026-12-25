# Proposal

## Why

Editing a busy pattern is destructive today: a wrong click, preset or step-count change
cannot be taken back, and the session autosaves the mistake. Undo/redo is the safety net
that makes the grid comfortable to experiment with.

## What Changes

- Two small header chips, `Undo` and `Redo`, disabled when there is nothing to undo or
  redo.
- History snapshots recorded for note-level edits: toggling drum or synth cells, loading
  a preset, changing step count, adding/removing synth lines, toggling mute.
- `Ctrl/Cmd+Z` undoes, `Ctrl/Cmd+Shift+Z` or `Ctrl+Y` redoes; form fields keep their
  native behaviour.
- Undo/redo restores the session, persists it and updates the grids; history is in memory
  only (not saved across reloads).

## Capabilities

### New Capabilities

- `undo-redo`: history of note edits with undo and redo controls.

### Modified Capabilities

- `keyboard-shortcuts`: adds undo and redo key shortcuts.

## Impact

`src/pattern.ts` (`clonePattern`), `src/main.ts` (history stacks, buttons, shortcuts,
record calls), `src/style.css` (history chip style). Out of scope: undo of tempo, swing,
waveform, cutoff, octave, decay and step previews; persisted history; redo branching UI.
