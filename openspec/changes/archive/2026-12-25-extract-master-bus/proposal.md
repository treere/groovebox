# Proposal

## Why

Live ensureAudio and offline render duplicated master gain/duck/EQ/limiter wiring; changes
could drift between playback and export.

## What Changes

- Add `src/master-bus.ts` `createMasterBus(ctx, volume, options)` returning
  master/duck/eq/limiter/(optional streamDest); use in live audio (mediaStream true) and
  render (no stream).

## Capabilities

### New Capabilities

- `extract-master-bus`: shared master bus module for live and offline audio.

### Modified Capabilities

None.

## Impact

`src/master-bus.ts`, `src/main.ts`, `src/render.ts`, CHANGELOG. Out of scope: synth bus
refactor, grid module.
