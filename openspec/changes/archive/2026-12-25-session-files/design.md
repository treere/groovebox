# Design

## Context

`storage.ts` already owns the versioned payload and strict `parseSession`; `main.ts` owns
live state and UI sync; import must update controls too. See proposal.md.

## Decisions

**Serialization.** Export `serializeSession(session)` from `storage.ts` returning
`JSON.stringify({ version: STORAGE_VERSION, ...session })`; `saveSession` reuses it.

**Export.** `Export JSON` chip builds a `Blob` of `serializeSession(session)` (session
snapshot with cloned pattern and `currentBpm/currentSwing/volume/activeLine`), downloads as
`drum-machine-session.json` via the object-URL anchor pattern.

**Import.** Hidden `<input type="file" accept="application/json,.json">` triggered by the
`Import` chip. On `change`: read `file.text()`, `JSON.parse`, `parseSession`; null ->
`Import failed` feedback; valid -> `applySession(session)`. `applySession` assigns
`steps`, `pattern` (via `resizePattern`/clone), `activeLine` (clamped), `volume`, updates
BPM/swing/volume inputs and readouts, step buttons, tab controls, grids, scheduler
steps/bpm/swing and master gain, persists, clears undo/redo stacks and updates history
buttons. Feedback uses a 1.5 s timer resetting the button label to `Import`; the input value
is cleared in `finally` so the same file can be re-imported.

## Risks / Trade-offs

- [Importing while playing] → scheduler setters apply immediately; grid rebuilds and
  playback continues with the new pattern.
- [Importing a v1–v4 payload] → accepted through the existing version migrations.
- [Huge/malformed files] → JSON.parse/parseSession are guarded in try/catch, showing
  `Import failed`.
