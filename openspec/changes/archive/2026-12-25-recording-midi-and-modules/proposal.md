# Proposal

## Why

The app can only be edited with mouse/touch. Musicians expect MIDI controllers and a
record button, and `main.ts` has grown into a monolith mixing audio graph, MIDI parsing and
grid navigation.

## What Changes

- Add Web MIDI input toggle and a Record button: MIDI note-on triggers drums (GM map) or
  synth notes on the active line; while playing and armed, notes are quantized to the
  current step and written into the active pattern (undoable).
- Extract shared modules: `synth-bus.ts` (echo + reverb graph used by live and offline),
  `midi-input.ts` (note/velocity mapping), `grid-nav.ts` (keyboard focus movement),
  `ui.ts` (param panel helper).

## Capabilities

### New Capabilities

- `midi-input`: Web MIDI input and live recording.

### Modified Capabilities

None.

## Impact

`src/main.ts`, `src/synth-bus.ts`, `src/midi-input.ts`, `src/grid-nav.ts`,
`src/ui.ts`, `src/render.ts`, `src/style.css`, tests, README, CHANGELOG. Out of scope:
MIDI clock sync, MIDI learn, CC mapping.
