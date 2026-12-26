# Design

## Context

Drum voices were synthesized in `voices.ts`; no binary storage existed. See proposal.md.

## Decisions

- Model: `DrumSample {id,name,start,end}`; `Pattern.drumSamples` per voice default null;
  storage v18 validates/clamps; share decode defaults null (audio not shared); clone/resize
  copy.
- `samples.ts`: IndexedDB `groovebox-samples` store `samples` with `saveSample`,
  `loadSample`, `deleteSample`; `playSample(ctx, output, buffer, time, velocity, pan,
  start, end, send)` uses AudioBufferSourceNode with offset/duration, gain, optional
  StereoPanner and send gain.
- Main: `sampleBuffers` map; `ensureSampleBuffers(ctx)` loads/decodes referenced samples
  before playback; `collectSampleData()` loads ArrayBuffers for export; live scheduler
  and render use sample when buffer exists else `triggerVoice`; export options pass
  `sampleData` and render decodes with OfflineAudioContext.
- UI: Samples `details.menu` with voice select, file input, name, start/end ranges and
  clear; import decodes with a temporary AudioContext, saves to IndexedDB, records history
  and persists; trim edits are undoable per gesture.
- Tests: storage round-trip/defaults; e2e uploads a generated WAV, checks name/trim
  persistence.

## Risks / Trade-offs

- [IndexedDB unavailable/private mode] → import shows decode error; playback falls back to
  synthesis.
- [Large samples] → stored in IndexedDB, not localStorage; export loads only referenced
  ids.
