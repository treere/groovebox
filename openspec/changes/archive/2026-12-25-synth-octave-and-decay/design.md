# Design

## Context

`SynthLine` has `waveform`, `cutoff`, `muted`, `notes`. `triggerSynth` takes
`{ waveform, cutoff }` and uses a fixed decay to `time + 0.25`. Storage is version 2 and
already supports reading older versions. See proposal.md.

## Goals / Non-Goals

**Goals:**

- Two small controls in the existing Synth header; no new rows or panels.
- Defaults reproduce today's sounds exactly (octave 0, decay 0.25 s).

**Non-Goals:**

- No attack/sustain/release, no per-note envelope, no range beyond ±2 octaves.

## Decisions

**Model.** `SynthLine` gains `octave: number` and `decay: number`. Constants in
`pattern.ts`: `MIN_SYNTH_OCTAVE = -2`, `MAX_SYNTH_OCTAVE = 2`,
`DEFAULT_SYNTH_OCTAVE = 0`. Constants in `voices.ts`: `SYNTH_DEFAULT_DECAY = 0.25`,
`SYNTH_MIN_DECAY = 0.05`, `SYNTH_MAX_DECAY = 1.2`. `createSynthLine` sets the defaults;
`resizePattern` copies both fields. `previewSynth` and the scheduler use
`midi + 12 * line.octave`.

**Pitch labels.** `synthPitchLabel(index, octave = 0)` computes
`midi = SYNTH_PITCHES[index] + 12 * octave`, pitch name from `midi % 12` and octave from
`Math.floor(midi / 12) - 1`, so `C4` becomes `C3` at octave −1. `buildGrids` passes the
selected line's octave; the octave `<select>` change updates the line, rebuilds grids
(labels/aria) and persists.

**Synth voice.** `SynthParams` becomes `{ waveform, cutoff, decay }`. Envelope: gain
`0 -> 0.25` linear over 0.005 s, then `exponentialRampToValueAtTime(0.001, time +
decay)`; oscillator stops at `time + decay + 0.05`. Decay is clamped to 0.05–1.2 s.

**Controls.** After cutoff, add Octave `<select>` (`aria-label="Synth octave"`, options
`-2..2`, labels `-2`…`+2`) and Decay range (`aria-label="Synth decay"`, min 50, max 1200,
step 10, value in ms) with readout in seconds (`0.25 s`). `syncSynthControls` sets both
from the selected line; input events mutate the line and persist. Decay changes do not
need a grid rebuild; octave changes do because labels change.

**Storage.** `STORAGE_VERSION = 3`, supported versions `[1, 2, 3]`. For any version,
missing `octave` defaults to 0 and missing `decay` to 0.25; when present they must be
finite numbers and are clamped to their ranges (octave rounded to integer). Saves always
write version 3 with both fields.

## Risks / Trade-offs

- [Two more controls crowd the Synth header on phones] → `.synth-tools` and
  `.synth-controls` already wrap; controls stay compact (select + small slider).
- [Octave shift while playing changes notes already scheduled] → scheduled notes keep the
  frequency captured at schedule time; the change applies from the next scheduled step,
  consistent with existing cutoff behaviour.
