# Spec Delta

## ADDED Requirements

### Requirement: Synth sound presets

The Synth controls SHALL provide a Sound selector with named presets (at least Bass, Lead,
Pluck, Pad, Acid, Bell) that applies the preset's waveform, cutoff, octave, transpose,
decay, attack, resonance and level to the selected line only. Applying a preset SHALL NOT
change notes, mute/solo state, step count or other lines, SHALL be one undo entry and
SHALL reset the selector to its placeholder.

#### Scenario: Apply a bass preset

- **WHEN** the user picks Bass for a line with notes
- **THEN** the line's waveform, cutoff, octave, decay, attack, resonance and level match
  the preset, its notes are unchanged and the selector resets

#### Scenario: Preset applies to the selected line only

- **WHEN** two lines exist and a preset is applied to the first
- **THEN** the second line keeps its settings and notes untouched

#### Scenario: Undo a preset

- **WHEN** the user undoes after applying a preset
- **THEN** all line settings return to their previous values and storage agrees
