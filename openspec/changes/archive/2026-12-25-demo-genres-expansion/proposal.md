# Proposal

## Why

Demo set had four songs; the studio supports many genres and LFO/chord features that were
not showcased.

## What Changes

- Add five demo songs: deep-house-sunrise (deep house 124), jungle-runner (jungle 164),
  dubstep-wobble (dubstep 140 with tempo-synced LFO cutoff), afrobeat-sunrise (afrobeat
  108), reggaeton-fuego (reggaeton 95).
- Extend LineSpec/makeLine with optional chord and LFO fields; regenerate public/examples
  JSON; update landing quick links and README ids.

## Capabilities

### New Capabilities

- `demo-genres-expansion`: one demo song per genre.

### Modified Capabilities

None.

## Impact

`src/demo-songs.ts`, `public/examples/*.json`, `index.html`, `README.md`, CHANGELOG. Out of
scope: landing cards for every new song (quick links added instead).
