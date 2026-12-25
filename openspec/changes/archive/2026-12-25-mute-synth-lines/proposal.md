# Proposal

## Why

With several synth lines there is no way to silence one temporarily without deleting its
notes. Mute is expected in any multi-track sequencer and costs almost no screen space.

## What Changes

- Synth lines gain a per-line `muted` state. A `Mute` chip next to `+ Add` / `Remove`
  toggles the selected line; its tab is visibly muted.
- A muted line keeps its notes and settings editable and visible, produces no sound
  during playback, and still previews when the user clicks its cells or pitch labels.
- Mute state is saved with the session (storage schema version 2, existing version 1
  saves load with lines unmuted).
- Step-count resize preserves each line's mute state; presets still only touch drums.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `melodic-synth`: per-line mute toggle behaviour and playback exclusion.
- `session-persistence`: saved sessions include each synth line's mute state, with
  backward-compatible load of version 1 payloads.

## Impact

`src/pattern.ts` (SynthLine type and helpers), `src/storage.ts` (version 2 and v1
migration), `src/main.ts` (mute button, muted tab style, playback skip),
`src/style.css`. Out of scope: mute for drum voices, solo, volume per line.
