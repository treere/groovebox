# Proposal

## Why

Synth lines have static cutoff/level and the synth bus has no modulation effects; users
want movement and classic chorus/phaser color.

## What Changes

- Add per-line LFO: target Off/Cutoff/Level, rate 0.1–10 Hz, depth 0–100%, applied to
  filter cutoff or note gain in preview/playback/export.
- Add global synth-bus Chorus (mix/rate/depth) and Phaser (mix/rate/depth) with live
  updates and offline parity.
- Persist in storage v19/share (`lft/lfr/lfd`, `cm/cr/cd/pm/pr/pd`); UI controls in Mod
  and FX panels; regenerate examples.

## Capabilities

### New Capabilities

- `modulation-and-chorus-phaser`: per-line LFO and global chorus/phaser.

### Modified Capabilities

None.

## Impact

`src/pattern.ts`, `src/voices.ts`, `src/synth-bus.ts`, `src/render.ts`, `src/storage.ts`,
`src/share.ts`, `src/main.ts`, `src/demo-songs.ts`, `public/examples/*.json`, tests,
README, CHANGELOG, backlog. Out of scope: tempo-synced LFO, per-line chorus/phaser sends.
