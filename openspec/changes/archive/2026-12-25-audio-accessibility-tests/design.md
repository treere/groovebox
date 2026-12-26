# Design

## Context

Vitest coverage included only pure modules; no axe dependency; WAV export tested only by
download. See proposal.md.

## Decisions

- Fake AudioContext in `tests/unit/audio-graph.test.ts` implements param methods, nodes,
  buffers and OfflineAudioContext global; tests call audio APIs and assert graph values.
- `vitest.config.ts` includes voices, synth-bus, line-delay, synth-playback,
  synth-presets, performance, recording, midi-cc, midi-input; thresholds 75/60/75/75.
- `@axe-core/playwright` dev dependency; e2e filters serious/critical violations on
  landing and app; fixes: chain chips `role=group`, Rec aria-label includes "Rec", 8×2
  aria-label includes "8×2".
- WAV e2e parses header (channels=2, data size), computes left/right RMS from Int16 PCM.
- `biome.json` ignores test-results/playwright-report/coverage.

## Risks / Trade-offs

- [Fake AudioContext diverges from browser] → e2e WAV test covers real OfflineAudioContext
  output.
- [Axe serious-only gate] → moderate/minor issues may remain; serious/critical blocked.
