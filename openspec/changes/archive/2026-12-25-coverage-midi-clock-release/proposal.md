# Proposal

## Why

CI verified correctness but not coverage; playback did not sync external MIDI gear; there
was no tagged release flow and README had screenshots but no motion demo.

## What Changes

- Add `vitest.config.ts` coverage thresholds on core modules, `npm run test:coverage`, CI
  runs coverage instead of plain unit tests.
- Send MIDI realtime start (0xFA), clock (0xF8, 24 PPQN at current BPM) and stop (0xFC)
  to all Web MIDI outputs while playback runs.
- Add tag-triggered Release workflow that runs checks, coverage, packages `dist` and
  creates a GitHub release; add README GIF demo.

## Capabilities

### New Capabilities

- `midi-clock-out`: MIDI realtime clock output during playback.

### Modified Capabilities

None.

## Impact

`vitest.config.ts`, `package.json`, `package-lock.json`, `.github/workflows/ci.yml`,
`.github/workflows/release.yml`, `src/midi-input.ts`, `src/main.ts`, unit tests, README,
CHANGELOG, `docs/screenshots/demo.gif`. Out of scope: MIDI clock input/sync, MIDI learn,
visual screenshot regression, branch protection (admin-only).
