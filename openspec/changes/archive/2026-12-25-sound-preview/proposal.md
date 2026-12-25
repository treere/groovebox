# Proposal

## Why

Placing a hit or a note is silent today: the only way to hear whether a synth pitch or a
drum voice is right is to start the whole loop. A quick preview on interaction makes the
grid usable as an instrument.

## What Changes

- Activating an inactive drum or synth cell plays that sound immediately, using the
  selected synth line's waveform and cutoff for synth notes.
- Deactivating a cell stays silent.
- Row labels become preview buttons: clicking a drum label plays its voice; clicking a
  synth pitch label plays that pitch with the selected line's settings.
- Any preview gesture also unlocks the audio context when playback has not started yet.
- Grids, tabs, transport and pattern data stay unchanged otherwise.

## Capabilities

### New Capabilities

- `sound-preview`: auditioning drum voices and synth notes from cells and row labels
  without starting playback.

### Modified Capabilities

- `drum-sequencer`: audio unlock now also happens on the first preview gesture.

## Impact

`src/main.ts` (preview helper, cell activation hook, clickable row labels),
`src/style.css` (label affordance). No audio or pattern changes. Out of scope: previewing
while dragging, keyboard audition, preview volume control, sustained note hold.
