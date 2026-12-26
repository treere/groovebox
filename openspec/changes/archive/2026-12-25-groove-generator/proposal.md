# Proposal

## Why

A blank grid can stall creativity. A one-click Random groove — drums plus a pentatonic
riff on the selected synth line — gives an instant starting point that can be edited or
undone.

## What Changes

- A `Random` chip fills all drum rows with a generated groove (kick on beats, snare/clap on
  backbeats, hats, light percussion variation) and replaces the selected synth line's
  notes with a short pentatonic motif for the current step count.
- Other synth lines, all synth settings, tempo, swing and volume stay untouched.
- The action is a single undo entry and is persisted.

## Capabilities

### New Capabilities

- `groove-generator`: generative groove and riff starting points.

### Modified Capabilities

None.

## Impact

`src/pattern.ts` (`randomizeGroove`), `src/main.ts` (Random chip and handler). Out of
scope: seeded reproducible generation, melodic progression across bars, randomizing other
synth lines.
