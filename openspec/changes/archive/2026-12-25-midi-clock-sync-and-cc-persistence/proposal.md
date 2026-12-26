# Proposal

## Why

Groovebox could send MIDI clock but not follow an external clock, and learned CC mappings
were lost on reload.

## What Changes

- Add a Sync button that enables MIDI clock input sync: handle realtime Start (0xFA),
  Stop (0xFC) and Clock (0xF8) messages, derive BPM from 24 PPQN intervals and update
  tempo/scheduler; start/stop playback on transport messages; suppress MIDI clock output
  while sync input is active; persist sync toggle.
- Persist the MIDI CC learn map in localStorage (`groovebox/midi-cc`) with validation and
  default fallback.
- Add pure helpers `bpmFromClockIntervals`, `parseCcMap`, `serializeCcMap` and tests.

## Capabilities

### New Capabilities

- `midi-clock-sync`: external MIDI clock input and CC map persistence.

### Modified Capabilities

None.

## Impact

`src/midi-input.ts`, `src/midi-cc.ts`, `src/main.ts`, tests, README, CHANGELOG, backlog.
Out of scope: song position pointer, MIDI clock latency compensation, CC map UI editor.
