# Proposal

## Why

Synth lines lacked chord colour and note-length controls; note length data existed in the
model but was not persisted/encoded consistently.

## What Changes

- Add `SynthLine.chord` (Off/Major/Minor/Fifth) with Shape panel select; expand playback
  into chord intervals; persist in storage v20 and share (`chd`).
- Validate/persist per-step `noteLength` in storage v20 and share (`ln`); wire gate in
  synth playback; update examples to v20.
- Add e2e test for chord and note-length persistence.

## Capabilities

### New Capabilities

- `pattern-musicality`: synth chords and persistent note length.

### Modified Capabilities

None.

## Impact

`src/pattern.ts`, `src/storage.ts`, `src/share.ts`, `src/synth-playback.ts`, `src/main.ts`,
`src/demo-songs.ts`, examples, tests, README, CHANGELOG. Out of scope: A/B fill variants
and richer swing humanization.
