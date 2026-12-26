# Proposal

## Why

Synth lines are dry. A tempo-synced echo on the synth bus adds depth and space without
touching drums, using one shared effect and three simple controls.

## What Changes

- Add a synth bus with a feedback delay effect controlled by `Echo` mix (0–100%, default
  0), `Feedback` (0–80%, default 35%) and `Time` (1/16, 1/8, 3/16, 1/4; default 3/16).
- Route synth previews, playback and WAV export through the same synth bus/delay graph so
  echo sounds identical live and in the exported file; drums stay dry.
- Persist echo settings in sessions/share links; older sessions load mix 0 (off).

## Capabilities

### New Capabilities

- `synth-fx`: tempo-synced echo for the synth bus.

### Modified Capabilities

None.

## Impact

`src/main.ts`, `src/render.ts`, `src/storage.ts`, `src/share.ts`, `src/pattern.ts`,
`src/style.css`, README. Out of scope: reverb, chorus, per-line sends, separate drum FX.
