# Design

## Context

Web MIDI access already exposed inputs; outputs were ignored. Unit tests were run without
coverage; releases were manual. See proposal.md.

## Decisions

- Coverage: `vitest.config.ts` with v8 provider, include core modules (pattern, storage,
  share, midi, midi-input, demo-songs, grid-nav, zip), thresholds statements/functions/
  lines 55 and branches 50; `test:coverage` script; CI runs it.
- MIDI clock: `midiClockIntervalMs(bpm) = 60000 / bpm / 24`; `MidiAccessLike.outputs`
  with `send(number[])`; main keeps `midiClockTimer`, sends Start on playback start,
  recursive `setTimeout` Clock using current BPM, Stop on stop/disable; enabling MIDI
  during playback starts clock, denying/unsupported stays silent.
- Release: `.github/workflows/release.yml` on tags `v*`, permissions contents: write,
  runs check + coverage, tars `dist`, creates release with generated notes and archive.
- Demo GIF: three Playwright screenshots (main, Mix menu, Session menu) assembled with
  Pillow into `docs/screenshots/demo.gif` and embedded in README.

## Risks / Trade-offs

- [Clock jitter] → `setTimeout` resolution is fine for casual sync; a future AudioWorklet
  could provide sample-accurate timing.
- [Coverage excludes main/audio modules] → thresholds target pure logic; browser behavior
  is covered by e2e.
