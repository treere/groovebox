# Proposal

## Why

Echo time is global; lines with different roles (dry sub, long pad, short pluck) need
their own delay time while sharing echo mix/feedback.

## What Changes

- Add per-line `delaySteps` (0 = follow global, or 1–4 steps) to synth lines, storage v17
  and share links (`dt`).
- Route each synth line through its own delay chain (input, delay, wet, feedback) using
  the line's time or the global echo time, scaled by global echo mix/feedback, in live
  playback and WAV/stems export.
- Add a Delay time select in the Mod panel; regenerate examples to v17.

## Capabilities

### New Capabilities

- `per-line-delay-time`: per-line echo time override.

### Modified Capabilities

None.

## Impact

`src/pattern.ts`, `src/line-delay.ts`, `src/storage.ts`, `src/share.ts`, `src/render.ts`,
`src/main.ts`, `src/demo-songs.ts`, `public/examples/*.json`, tests, README, CHANGELOG,
backlog. Out of scope: per-line echo feedback/mix.
