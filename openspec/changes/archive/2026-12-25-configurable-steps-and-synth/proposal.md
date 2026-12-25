# Proposal

## Why

A 16-step drum loop is the whole instrument today: patterns cannot be longer or shorter,
and there is no melodic voice to write a bassline or a riff on top of the drums.

## What Changes

- Step count becomes configurable (8, 16 or 32 steps, default 16) for the whole
  sequencer; existing steps are kept when the length changes and new steps start inactive.
- A melodic synth section is added: a note grid over 12 chromatic pitches (C4 to B4)
  sharing the same transport, tempo, swing and step count as the drums, plus synth
  controls for waveform and filter cutoff.
- Presets adapt to the current step count (truncated or repeated).
- Playhead highlight spans drum and synth grids.
- New capability `melodic-synth`; `drum-sequencer` deltas for configurable length.

## Capabilities

### New Capabilities

- `melodic-synth`: note grid, polyphonic synth voice, waveform and cutoff controls,
  playback through the shared transport.

### Modified Capabilities

- `drum-sequencer`: step grid length becomes configurable; playback loops over the
  configured length; presets adapt to that length.

## Impact

Changes `src/pattern.ts` (pattern shape, resizing), `src/scheduler.ts` (variable loop
length), `src/voices.ts` (synth voice), `src/main.ts` and `src/style.css` (controls,
synth grid, dynamic columns). No new dependencies. Out of scope: per-step velocity,
per-note length, multiple synth tracks, keyboard input, saving patterns, scales or
chords helpers.
