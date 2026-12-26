# Proposal

## Why

Synth lines still sound static: no pitch modulation, no filter movement and no space.
Adding per-line vibrato/filter envelope and a shared convolution reverb completes the
synth voice.

## What Changes

- Add per-line `vibratoDepth` (0–100%), `vibratoRate` (0.5–12 Hz) and `filterEnv`
  (0–100%) applied in preview, playback, WAV and stems.
- Add global synth reverb (`reverbMix` 0–100%, `reverbSize` 0.3–4 s) with a generated
  convolution impulse, shared by preview, playback and export; drums stay dry.
- Add Mod and FX controls, persist in storage v10/share links, update demo songs/examples.

## Capabilities

### New Capabilities

- `synth-modulation`: per-line vibrato and filter envelope.
- `synth-reverb`: shared convolution reverb on the synth bus.

### Modified Capabilities

None.

## Impact

`src/pattern.ts`, `src/voices.ts`, `src/storage.ts`, `src/share.ts`, `src/render.ts`,
`src/main.ts`, `src/demo-songs.ts`, `examples/`, README, CHANGELOG. Out of scope:
per-line reverb sends, chorus, phaser.
