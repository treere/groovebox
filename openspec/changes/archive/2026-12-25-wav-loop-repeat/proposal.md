# Proposal

## Why

Exporting one bar is short for listening or importing into a DAW. Rendering 1, 2 or 4
repeats of the loop makes exports immediately usable without editing the wave afterwards.

## What Changes

- A small loop repetition selector (1x, 2x, 4x, default 1x) next to the export controls.
- `renderSessionWav` renders the loop `repeats` times before the decay tail; duration
  scales as `0.05 + repeats * loopDuration + 1.5` seconds.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `audio-export`: repeated loop rendering.

## Impact

`src/render.ts` (`repeats` option), `src/main.ts` (selector passed to export),
`src/style.css`. Out of scope: song arrangement of different patterns.
