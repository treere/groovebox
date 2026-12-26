# Proposal

## Why

Chain is a flat string limited to 8 letters; longer arrangements need repeated sections
without typing `AAAA`. A song mode with ordered sections and repeat counts makes
arrangements editable and exportable.

## What Changes

- Add `song: SongSection[]` (`slot`, `repeats` 1–16, max 32 sections) to sessions,
  storage v15 and share links (`sg`).
- Add a Song menu in the toolbar: add section (slot + repeats), per-row slot/repeats,
  move up/down, remove, clear; edits are undoable and reset playback position.
- Playback follows song sections when present (repeats then next section, looping the
  song); WAV/MIDI/stems export expands song sections into the chain string.
- Regenerate examples to v15.

## Capabilities

### New Capabilities

- `song-mode`: ordered song sections with repeats.

### Modified Capabilities

None.

## Impact

`src/pattern.ts`, `src/storage.ts`, `src/share.ts`, `src/main.ts`, `src/style.css`,
`src/demo-songs.ts`, `public/examples/*.json`, tests, README, CHANGELOG,
`openspec/BACKLOG.md`. Out of scope: per-section automation, named sections, song
templates.
