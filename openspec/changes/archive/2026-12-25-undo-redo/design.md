# Design

## Context

State is held in `main.ts` (`steps`, `pattern`, `activeLine`) and persisted after each
mutation. `Pattern` contains drums and synth lines with notes and parameters. See
proposal.md.

## Goals / Non-Goals

**Goals:**

- Simple, predictable snapshot history; no diffing.
- Buttons for touch users and canonical shortcuts for desktop.

**Non-Goals:**

- No history for sliders/tempo/swing/sound parameters, no persisted history, no
  branching timeline UI.

## Decisions

**Snapshot.** `Snapshot = { steps: StepCount; pattern: Pattern; activeLine: number }`.
`clonePattern(pattern)` in `pattern.ts` deep-copies drums arrays, each line's fields
(`waveform`, `cutoff`, `octave`, `decay`, `muted`) and note rows.
`snapshot()` returns a cloned snapshot of the current state; restore clones the stored
snapshot again so the stack entries are never mutated. History lives in two arrays
`undoStack` / `redoStack` capped at 50 entries (oldest shifted out).

**Recording.** `recordHistory()` pushes `snapshot()` to `undoStack`, clears `redoStack`
and updates button disabled state. It is called at the start of: drum cell toggle, synth
cell toggle, preset load, step-count change, add line, remove line, mute toggle (and any
later action that edits notes). Preview clicks happen in the same handlers after the
state change; no separate history entry. Slider/parameter handlers do not record.

**Undo / redo.** `undo()` pops from `undoStack`, pushes current snapshot to `redoStack`,
restores the popped snapshot. `redo()` mirrors it. `restoreSnapshot(s)` assigns `steps`,
`pattern` (clone), clamps `activeLine`, updates `scheduler.setSteps`, step-count buttons,
tabs, synth controls, grids, persists, and refreshes button state.

**UI.** After the Play button, two chips `Undo` and `Redo` (`.history-button`, same chip
look as preset buttons, disabled styling at 0.4 opacity) with `title` hints mentioning
the shortcuts. `updateHistoryButtons()` sets `disabled` from stack lengths.

**Keyboard.** The existing window keydown listener checks form-field targets first
(`input, select, textarea, [contenteditable="true"]`). For other targets, `Ctrl/Cmd+Z`
calls undo (Shift switches to redo), `Ctrl/Cmd+Y` calls redo, with `preventDefault()`;
Space handling remains unchanged.

## Risks / Trade-offs

- [Snapshots include sound parameters, so undoing an early note edit also reverts
  parameters changed later] → acceptable for an in-memory note-edit history; documented
  in proposal out-of-scope.
- [Undo during playback] → scheduler reads the restored pattern live; `setSteps` keeps
  the loop length in sync and clears the playhead queue like a normal resize.
