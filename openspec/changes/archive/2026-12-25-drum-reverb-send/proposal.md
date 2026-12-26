# Proposal

## Why

Drums are always dry while the synth bus has convolution reverb; snares, claps and
percussion need room without wetting the whole kit.

## What Changes

- Add per-voice `reverbSend` (0–100%, default 0) to drum mix, routed to the shared reverb
  input in live playback and offline export; preview stays dry.
- Add a reverb send slider per voice in the Mix menu; persist in storage v14 and share
  links (`dm.r`); demo songs set modest sends on snare/clap.
- Regenerate examples to v14.

## Capabilities

### New Capabilities

- `drum-reverb-send`: per-voice drum reverb send.

### Modified Capabilities

None.

## Impact

`src/pattern.ts`, `src/voices.ts`, `src/synth-bus.ts`, `src/render.ts`, `src/storage.ts`,
`src/share.ts`, `src/main.ts`, `src/style.css`, `src/demo-songs.ts`,
`public/examples/*.json`, tests, README, CHANGELOG, `openspec/BACKLOG.md`.
Out of scope: per-voice delay send, drum reverb size per voice.
