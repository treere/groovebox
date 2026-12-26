# Design

## Context

`handleMidiMessage` ignored realtime messages (length 1) and `midiCcMap` was in-memory;
clock output existed. See proposal.md.

## Decisions

- `midi-input.ts`: `bpmFromClockIntervals(intervals)` averages intervals and returns
  `60000 / (avg * 24)` clamped 40–240.
- `midi-cc.ts`: `parseCcMap(raw)` validates JSON object keys 0–127 and target names,
  falls back to defaults; `serializeCcMap` writes JSON.
- Main: `midiClockSync` loaded from `groovebox/midi-sync`; Sync button toggles and persists;
  `handleMidiMessage` dispatches status >= 0xF8 to `handleMidiRealtime` before length
  checks; realtime handler starts/stops playback and updates BPM every clock (persist every
  24 pulses); `startMidiClock`/`stopMidiClock` return early when sync input active.
- CC learn writes `groovebox/midi-cc`; map initialized with `parseCcMap`.
- Tests: unit helpers; e2e Sync button toggle/persistence.

## Risks / Trade-offs

- [Clock jitter] → averages up to 24 intervals; updates rounded BPM.
- [Feedback loop] → clock output disabled while sync input enabled.
