# Proposal

## Why

The synth only covers C4–B4 with a fixed short envelope: no bass lines below C4 and no
control over how long notes ring. Octave shift and decay are the two parameters that
multiply the synth's musical range with only two small controls.

## What Changes

- Each synth line gains an octave selector (−2 to +2, default 0): the grid's pitch labels,
  previews and playback shift by that many octaves, so a line can be a bass (octave −2)
  or a high lead (+1/+2).
- Each synth line gains a decay control (0.05–1.2 s, default 0.25 s) applied to the
  amplitude envelope of its notes.
- Both values are per line, shown in the synth controls of the selected line, and saved
  with the session (storage version 3; version 1 and 2 saves load with defaults).

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `melodic-synth`: octave range and decay controls per line.
- `session-persistence`: saved synth lines include octave and decay, with migration from
  versions 1 and 2.

## Impact

`src/pattern.ts` (`SynthLine` fields), `src/voices.ts` (decay parameter and envelope),
`src/storage.ts` (version 3 and defaults), `src/main.ts` (controls, labels, playback),
`src/style.css`. Out of scope: attack/sustain/release controls, arbitrary pitch range
beyond ±2 octaves, per-note decay.
