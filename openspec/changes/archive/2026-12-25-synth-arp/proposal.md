# Proposal

## Why

When several notes share a step the synth plays a chord. An arpeggiator mode turns those
chords into movement (ascending or descending) inside the step, adding classic synth
sequencer behaviour without a second grid.

## What Changes

- Each synth line gains an `arp` mode (`off`, `up`, `down`, default `off`).
- With `up` or `down`, notes active on the same step play sequentially and evenly spaced
  within that step in ascending or descending pitch order; single-note steps are unchanged.
- Arp mode is per line, persisted (storage version 7), shared in links, exported to WAV and
  previews remain single notes.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `melodic-synth`: per-line arpeggiator for multi-note steps.
- `session-persistence`: arp mode saved with defaults for older versions.

## Impact

`src/pattern.ts` (field/type/helpers), `src/synth-playback.ts` (new shared step trigger),
`src/render.ts`, `src/main.ts`, `src/storage.ts`, `src/share.ts`. Out of scope: arp rate
separate from note count, octave range expansion, arp patterns.
