# Proposal

## Why

LFO rates were Hz-only, and there was no way to capture an improvised performance as
audio from inside the app.

## What Changes

- Add per-line LFO sync (Off, 1/4, 1/8, 1/16) persisted in storage/share (`lfs`); effective
  Hz computed from current BPM in synth playback; Mod select; rate disabled while synced.
- Add Record audio in Session menu using MediaRecorder on a MediaStreamDestination
  connected after the limiter; stop downloads `groovebox-recording.webm`.
- Unit test for sync mapping; e2e for LFO sync persistence and audio download.

## Capabilities

### New Capabilities

- `lfo-sync-and-audio-rec`: tempo-synced LFO and live WebM capture.

### Modified Capabilities

None.

## Impact

`src/pattern.ts`, `src/storage.ts`, `src/share.ts`, `src/synth-playback.ts`, `src/main.ts`,
`src/style.css`, tests, README, CHANGELOG. Out of scope: offline render of sidechain,
recorded loop import/playback.
