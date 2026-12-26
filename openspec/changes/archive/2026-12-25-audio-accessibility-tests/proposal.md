# Proposal

## Why

Coverage only targeted pure logic; audio graph modules and accessibility were untested,
and the WAV export had no signal-level assertion.

## What Changes

- Add fake-AudioContext unit tests covering voices, synth bus, line delay, synth playback,
  samples and synth presets; include audio modules in coverage and raise thresholds to
  75% statements/lines/functions and 60% branches.
- Add Playwright axe accessibility test (no serious/critical violations on landing/app)
  and fix reported ARIA/label issues.
- Add WAV export e2e test parsing RIFF stereo PCM, asserting non-silence and drum pan
  left/right RMS ratio.
- Ignore test artifacts in Biome.

## Capabilities

### New Capabilities

- `audio-accessibility-tests`: audio graph coverage, WAV signal assertions and axe checks.

### Modified Capabilities

None.

## Impact

`tests/unit/audio-graph.test.ts`, `tests/unit/synth-presets.test.ts`, `tests/e2e`,
`vitest.config.ts`, `biome.json`, `src/main.ts` (ARIA labels), `package.json`,
`package-lock.json`, README, CHANGELOG, backlog. Out of scope: browser-based coverage of
main.ts, visual regression beyond slot bar.
