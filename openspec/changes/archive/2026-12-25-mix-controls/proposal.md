# Proposal

## Why

With several synth lines there is no way to isolate one quickly (Solo), and the only
loudness control is the device volume. A solo chip per synth line and a master volume
slider complete the minimal mixing workflow without adding panels.

## What Changes

- Synth line tabs gain a `Solo` chip next to `Mute`; when any line is soloed only soloed
  lines sound (solo overrides mute on those lines); soloed tabs are highlighted.
- Header gains a `Volume` slider (0–100%, default 80%) bound to the master gain for live
  playback and previews, and used by the WAV export.
- Solo and volume are persisted (storage version 4; older versions load with solo false
  and volume 80%) and solo toggling is recorded in undo history.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `melodic-synth`: solo state per line and playback audibility rules.
- `drum-sequencer`: master volume control.
- `session-persistence`: saved session includes solo and volume; version 3 migration.
- `undo-redo`: solo toggles are recorded edits.

## Impact

`src/pattern.ts` (`solo` field, `isLineAudible`), `src/storage.ts` (version 4),
`src/render.ts` (volume and audibility), `src/main.ts` (Solo chip, Volume slider,
audibility checks), `src/style.css`. Out of scope: drum mute/solo, per-line volume,
volume automation.
