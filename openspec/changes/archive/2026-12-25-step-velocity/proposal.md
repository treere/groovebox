# Proposal

## Why

Every hit has the same loudness, so patterns sound mechanical. Per-step velocity levels
(normal, accent, ghost) for drums and synth notes add groove and dynamics.

## What Changes

- Add a Velocity brush selector (`Normal`, `Accent`, `Ghost`) in the toolbar applied to
  drum and synth grid clicks and drag painting.
- Store per-cell velocity levels (0 normal, 1 accent, 2 ghost) for every drum row and
  synth pitch row; accent louder (1.4×), ghost quieter (0.45×) on preview, playback and
  WAV export.
- Show accents with a brighter/ringed cell and ghosts dimmed; persistence defaults old
  sessions to normal.

## Capabilities

### New Capabilities

- `step-velocity`: velocity levels and brush.

### Modified Capabilities

None.

## Impact

`src/pattern.ts`, `src/voices.ts`, `src/synth-playback.ts`, `src/render.ts`,
`src/storage.ts`, `src/share.ts`, `src/main.ts`, `src/style.css`, `src/demo-songs.ts`.
Out of scope: per-step velocity automation curves, MIDI velocity export.
