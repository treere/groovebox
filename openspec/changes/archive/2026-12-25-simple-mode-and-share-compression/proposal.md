# Proposal

## Why

The studio is dense for casual use, and very long sessions can still exceed QR capacity;
the mobile header scroll affordance is subtle.

## What Changes

- Add a persisted Simple mode toggle hiding advanced controls (MIDI/CC Learn/Sync,
  Performance, Samples, Song mode, Quantize/Accent, Mod/FX panels).
- Add LZ-string compressed share links (`#z=`) used by the QR modal when the normal URL
  exceeds ~2900 chars; `sessionFromHash` decodes both `#p=` and `#z=`.
- Add a right-edge fade mask on the mobile top row to signal horizontal scroll.
- Add unit/e2e tests.

## Capabilities

### New Capabilities

- `simple-mode-and-share-compression`: Simple mode and compressed share links.

### Modified Capabilities

None.

## Impact

`src/main.ts`, `src/share.ts`, `src/style.css`, `package.json`, `package-lock.json`,
tests, README, CHANGELOG. Out of scope: URL shortener backend, server-side compression.
