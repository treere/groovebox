# Design

## Context

`pattern` holds drums (boolean per voice/step) and lines (notes per pitch/step plus
settings). `recordHistory`, `syncAll` and `persist` already exist in `main.ts`. See
proposal.md.

## Goals / Non-Goals

**Goals:**

- One chip, no dialog, undo-able; settings untouched.

**Non-Goals:**

- No scoped clears (only drums / only active line), no settings reset.

## Decisions

Add pure `clearNotes(pattern)` in `src/pattern.ts`: fill every drum row and every synth
line's note rows with `false` in place. In `main.ts`, append a `Clear` button to
`presetRow` after the presets (class `preset clear-button`, title `Clear all notes
(undoable)`). Handler: `recordHistory()`, `clearNotes(pattern)`, `syncAll()`,
`persist()`. Because grid cells already reference the mutable pattern rows in
`syncAll`, no rebuild is needed; the playhead/transport are unaffected.

## Risks / Trade-offs

- [Accidental tap] → undo chip and `Ctrl/Cmd+Z` restore everything; history entry also
  makes the change reversible after reload? (history is in-memory only; undo works until
  reload, and the session is persisted cleared after reload).
