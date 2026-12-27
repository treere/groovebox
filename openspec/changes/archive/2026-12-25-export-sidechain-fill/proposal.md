# Proposal

## Why

Fill and sidechain were live-only; exported WAV/stems differed from what users heard.

## What Changes

- Add `sidechain` and `fill` RenderOptions; route master through duck gain before EQ/limiter,
  schedule duck on kick steps, and add snare/tom fill hits on last 4 steps inside render
  loop; pass current sidechainAmount/fillArmed from exportWav/exportStems.

## Capabilities

### New Capabilities

- `export-sidechain-fill`: offline parity for sidechain and fill.

### Modified Capabilities

None.

## Impact

`src/render.ts`, `src/main.ts`, tests, CHANGELOG. Out of scope: sample-based fill hits and
extreme link compression.
