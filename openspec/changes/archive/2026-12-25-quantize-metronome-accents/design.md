# Design

## Context

Recording used `step % steps`; metronome used `step === 0` accent. See proposal.md.

## Decisions

- `recording.ts`: `quantizeStep(step, steps, q)` wraps and rounds to nearest multiple of
  q modulo steps; `metronomeAccent(step, mode)` implements bar/half/beat/off.
- Main state `recordQuantize` and `metronomeAccentMode` loaded from localStorage keys
  `groovebox/record-quantize` and `groovebox/metronome-accent`; selects in a new
  `recordingGroup` in the toolbar; handlers persist.
- Recording call sites (MIDI note-on, keyboard pads) use `quantizeStep`; live scheduler
  metronome uses `metronomeAccent`.
- Tests: unit helpers; e2e selects persist across reload.

## Risks / Trade-offs

- [Quantize 1/2 on 8-step pattern] → modulo steps keeps result in range.
- [Settings not in session/share] → device-level preferences in localStorage.
