# Proposal

## Why

Synth lines all share the echo at full level, and drum voices are centered. Musicians need
a per-line delay send and per-voice pan.

## What Changes

- Add per-line `delaySend` (0–100%, default 100%) routing each synth note to the global
  echo bus through a send gain; preview/playback/WAV/stems share it.
- Add per-voice drum `pan` (-100…+100, default center) via StereoPannerNode in preview,
  playback and export; add pan sliders to the Mix menu.
- Storage v12, share link, demo songs/examples and tests updated.

## Capabilities

### New Capabilities

- `per-line-delay-and-pan`: synth delay send and drum pan.

### Modified Capabilities

None.

## Impact

`src/pattern.ts`, `src/voices.ts`, `src/synth-playback.ts`, `src/synth-bus.ts`,
`src/render.ts`, `src/storage.ts`, `src/share.ts`, `src/main.ts`, `src/style.css`, tests,
examples, README, CHANGELOG. Out of scope: tempo-synced per-line delay times, drum sends.
