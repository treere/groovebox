# Proposal

## Why

Local storage and share links cover most cases, but users also want a file they can back up,
version or move between machines. JSON export/import is the standard portable format.

## What Changes

- `Export JSON` downloads `drum-machine-session.json` containing the full versioned session
  (same validated shape as local storage).
- `Import` opens a file picker, validates the chosen JSON with `parseSession`, replaces the
  current session (steps, tempo, swing, volume, selected line, pattern), persists it and
  resets undo/redo; feedback labels `Imported!` / `Import failed` appear briefly.

## Capabilities

### New Capabilities

- `session-files`: export and import the session as a JSON file.

### Modified Capabilities

None.

## Impact

`src/storage.ts` (`serializeSession`), `src/main.ts` (buttons, hidden file input,
`applySession`), `src/style.css` if needed. Out of scope: file system access API, named
preset library, binary format.
