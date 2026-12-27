# Proposal

## Why

Offline pill and service worker registration/update handling lived at the bottom of
main.ts.

## What Changes

- Add `src/pwa.ts` with setupOfflinePill and registerServiceWorker; main calls them;
  remove inline blocks.

## Capabilities

### New Capabilities

- `extract-pwa-module`: PWA offline pill and SW registration module.

### Modified Capabilities

None.

## Impact

`src/pwa.ts`, `src/main.ts`, CHANGELOG. Out of scope: SW cache policy changes, grid/audio.
