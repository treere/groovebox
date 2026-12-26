# Proposal

## Why

Patterns sound mechanical and every active step always fires once. Per-step probability,
ratchet and humanize add groove and variation without editing patterns by hand.

## What Changes

- Add per-step arrays for drums (`drumProbability`, `drumRatchet`, `drumHumanize`) and
  synth lines (`probability`, `ratchet`, `humanize`), defaults 100/1/0.
- Add a Perf menu brush (Probability 0–100, Ratchet 1–4, Humanize 0–100) applied to cells
  activated next; deactivating resets defaults.
- Apply probability, ratchet timing and humanize timing in live playback, WAV/stems export
  and synth playback; persist in storage v16/share (`dp/dr/dh`, `lp/lr/lh`).

## Capabilities

### New Capabilities

- `probability-ratchet-humanize`: per-step performance modifiers.

### Modified Capabilities

None.

## Impact

`src/pattern.ts`, `src/performance.ts`, `src/storage.ts`, `src/share.ts`,
`src/synth-playback.ts`, `src/render.ts`, `src/main.ts`, `src/style.css`,
`src/demo-songs.ts`, `public/examples/*.json`, tests, README, CHANGELOG, backlog.
Out of scope: per-step velocity curves, probability on arp notes individually.
