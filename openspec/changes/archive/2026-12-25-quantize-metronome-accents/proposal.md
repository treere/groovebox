# Proposal

## Why

Recorded MIDI notes always snapped to the grid step and the metronome only accented the
bar start; users need coarser quantize and different accent patterns.

## What Changes

- Add a Quantize select (1/16, 1/8, 1/4, 1/2) used when recording MIDI/keyboard hits;
  persist in localStorage.
- Add a Metronome Accent select (Bar, Half-bar, Every beat, Off) controlling click
  accents; persist in localStorage.
- Add pure helpers `quantizeStep` and `metronomeAccent` with unit tests.

## Capabilities

### New Capabilities

- `quantize-metronome-accents`: record quantize and metronome accent settings.

### Modified Capabilities

None.

## Impact

`src/recording.ts`, `src/main.ts`, tests, README, CHANGELOG, backlog. Out of scope:
quantize strength, swing-aware quantize, metronome volume.
