# Proposal

## Why

All drums are synthesized; users want to load their own one-shots for a real sound
upgrade without a backend.

## What Changes

- Add `drumSamples` per voice (`id`, `name`, `start`, `end`) to patterns, storage v18;
  audio data stored locally in IndexedDB (`groovebox-samples`).
- Add a Samples menu in Drums: choose voice, import audio file, trim start/end 0–100%,
  clear; metadata persists in sessions, audio stays local.
- Playback and WAV/stems export use the sample when its buffer is available, falling back
  to synthesis if missing; share links omit sample audio.

## Capabilities

### New Capabilities

- `sample-import`: per-voice drum sample import and trim.

### Modified Capabilities

None.

## Impact

`src/pattern.ts`, `src/samples.ts`, `src/storage.ts`, `src/share.ts`, `src/render.ts`,
`src/main.ts`, `src/style.css`, `src/demo-songs.ts`, `public/examples/*.json`, tests,
README, CHANGELOG, backlog. Out of scope: sample slicing/pitch shift, cloud sync, sample
sharing in links.
