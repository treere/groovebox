# Proposal

## Why

A new user lands on an empty-looking grid with no context on what the instrument can do
and no documentation. Built-in demo songs show off drums, synth lines, sound presets and
arpeggios in one click; a README explains controls, shortcuts, architecture and the
OpenSpec workflow.

## What Changes

- Add four built-in demo songs (Neon Drive, Boom Bap Lounge, Acid Warehouse, Trap Night)
  selectable from a `Song…` dropdown in the toolbar; loading replaces drums, synth lines,
  tempo, swing, volume and step count as one undoable action.
- Add matching session files under `examples/` that can be loaded through Session →
  Import, and document them in the README.
- Add `README.md` covering features, quick start, interface guide, keyboard shortcuts,
  synth controls, demo songs, data formats, architecture and development workflow.

## Capabilities

### New Capabilities

- `demo-songs`: built-in song selector and bundled example sessions.

### Modified Capabilities

None.

## Impact

New `src/demo-songs.ts`, `README.md`, `examples/*.json`; `src/main.ts` (Song select,
`applySession` history option) and `src/style.css` if needed. No storage version change.
Out of scope: audio file demos, user-saved songs, MIDI export.
