# Proposal

## Why

Note lengths existed but only for the already-selected note in the Performance panel; writing
a sequence with mixed lengths required selecting and changing each note individually.

## What Changes

- Add a Length selector in the Synth section (`Synth note length`) acting as a brush for
  newly written notes (½/1/2/4 steps), persisted under `groovebox/note-length-brush`.
- setSynthCell writes the brush length for newly activated notes; Performance Note length
  control continues editing the selected note; brush does not overwrite previous notes.

## Capabilities

### New Capabilities

- `synth-length-brush`: direct varied-length note writing.

### Modified Capabilities

None.

## Impact

`src/main.ts`, `tests/e2e/app.spec.ts`, CHANGELOG. Out of scope: drag-resize note tails.
