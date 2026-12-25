# Proposal

## Why

One synth line limits the instrument to a single melodic voice: no bass under a lead, no
second riff. Multiple lines should coexist without making the page grow into a wall of
piano rolls.

## What Changes

- Synth section gains compact line tabs (`Synth 1`, `Synth 2`, ..., `+ Add`, `Remove`).
- One synth grid is visible at a time — the selected line — while all lines play together
  on the shared transport.
- Each line owns its notes, waveform and cutoff; switching tabs swaps the grid and the
  controls to that line.
- Removing is disabled/absent when only one line is left; at least one line always exists.
- Step count changes resize every line; presets still only replace the drums.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `melodic-synth`: adds multiple lines with per-line parameters, tab switching and
  simultaneous playback.

## Impact

`src/pattern.ts` (pattern holds a list of synth lines), `src/main.ts` (tabs, controls
rebinding, grid rebuild, playback loop over lines), `src/style.css` (tab bar). Out of
scope: per-line mute/solo, per-line volume, duplicating a line, reordering lines, line
names, saving patterns.
