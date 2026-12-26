# Design

## Context

Synth controls bind to `currentLine()` (`waveform`, `cutoff`, `octave`, `transpose`,
`decay`, `attack`, `resonance`, `level`); `refreshSynthLineUi` rebuilds tabs, syncs
controls, rebuilds grids and persists; `recordHistory` snapshots. See proposal.md.

## Decisions

`src/synth-presets.ts`:
- `SynthSoundPreset` with `{ id, name, waveform, cutoff, octave, transpose, decay, attack,
  resonance, level }`.
- Table: Bass (square, 600 Hz, octave −2, decay 0.35, attack 0.005, reso 1.5, level 1.0),
  Lead (sawtooth, 3200 Hz, octave 0, decay 0.25, attack 0.01, reso 2.2, level 0.9), Pluck
  (triangle, 2200 Hz, octave 0, decay 0.12, attack 0.002, reso 3.5, level 1.0), Pad
  (sawtooth, 1200 Hz, octave −1, decay 1.0, attack 0.25, reso 0.8, level 0.85), Acid
  (sawtooth, 750 Hz, octave −1, decay 0.18, attack 0.003, reso 9, level 0.95), Bell (sine,
  5000 Hz, octave +1, decay 0.8, attack 0.002, reso 0.5, level 0.8); all transpose 0.
- `applySynthSoundPreset(line, preset)` assigns those fields in place.

Main: Sound `<select>` (`aria-label="Synth sound preset"`, placeholder option `Sound
preset` value empty disabled selected) prepended to `synthControls` inside a `.control`
label `Sound`. Change handler finds preset, `recordHistory()`,
`applySynthSoundPreset(currentLine(), preset)`, `refreshSynthLineUi()`, then
`select.value = ''`. `syncSynthControls` also resets the select value to '' so tab
switches show the placeholder.

## Risks / Trade-offs

- [Octave changes from a preset change grid labels] → `refreshSynthLineUi` rebuilds grids
  with the line's new octave/transpose.
- [Selector looking stateful] → it always resets to placeholder; actual values are in the
  individual controls.
