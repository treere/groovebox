# Proposal

## Why

Building a variation of an existing synth line currently means re-entering every note and
parameter. Duplicating a line makes variations one click away.

## What Changes

- A `Duplicate` chip in the synth tabs row copies the selected line (notes, waveform,
  cutoff, octave, decay) into a new line right after it; the copy starts unmuted and not
  soloed and becomes selected.
- The action is one undo entry and is persisted/shared like any other line.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `melodic-synth`: duplicates a synth line.

## Impact

`src/pattern.ts` (`duplicateSynthLine`), `src/main.ts` (chip and handler). Out of scope:
copying between sessions, line names.
