# Proposal

## Why

Two slots with shared tempo and step count limit arrangements. Four slots with independent
steps/BPM let each section have its own length and speed.

## What Changes

- Extend pattern slots from A/B to A/B/C/D; each slot stores its own pattern, step count
  and BPM; switching slots restores grid and tempo and is undoable.
- Chain accepts letters A–D; live playback switches slot settings at loop boundaries;
  WAV/MIDI/stems export follows per-slot steps/BPM.
- Storage v11 stores `slots`, `slotSteps`, `slotBpm` with migration from v10; share links
  and examples updated.

## Capabilities

### New Capabilities

- `multi-slot-arrangement`: four slots with per-slot steps/BPM and chain A–D.

### Modified Capabilities

None.

## Impact

`src/pattern.ts`, `src/storage.ts`, `src/share.ts`, `src/render.ts`, `src/midi.ts`,
`src/scheduler.ts`, `src/main.ts`, `src/demo-songs.ts`, `examples/`, README, CHANGELOG.
Out of scope: per-slot swing/volume/FX.
