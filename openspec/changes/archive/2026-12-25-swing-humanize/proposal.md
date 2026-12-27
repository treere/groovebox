# Proposal

## Why

Swing only delayed odd 16ths with a rigid curve; a subtle deterministic micro-timing
humanization makes grooves feel less mechanical without adding random exports.

## What Changes

- Add `swingHumanizeOffset(bpm, swing, stepIndex)` (zero at swing 0, deterministic ±4% of
  a step scaled by swing/100) and include it in `stepTime`, live scheduler and WAV render.

## Capabilities

### New Capabilities

- `swing-humanize`: deterministic swing micro-timing.

### Modified Capabilities

None.

## Impact

`src/scheduler.ts`, `src/render.ts`, tests/unit/scheduler.test.ts, CHANGELOG. Out of
scope: user-configurable humanize amount, A/B fill variants.
