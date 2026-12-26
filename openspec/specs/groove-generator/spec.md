# groove-generator Specification

## Purpose

Generates a quick, musically structured groove for the drum rows and the selected synth
line so a pattern can start from something audible instead of a blank grid.

## Requirements

### Requirement: Randomize groove

The interface SHALL provide a Random control that replaces all drum rows with a generated
groove for the current step count and replaces the selected synth line's notes with a
short riff drawn from a pentatonic scale, while keeping synth settings, other synth lines,
step count, tempo, swing and volume. The action SHALL be one undo entry and persisted.

#### Scenario: Generate a groove

- **WHEN** the user presses Random with 16 steps
- **THEN** drums contain kick/snare/hat hits and the selected synth line contains a
  four-note riff, persisted to storage

#### Scenario: Respects the step count

- **WHEN** the step count is 8 or 32 and the user presses Random
- **THEN** every generated drum and synth row matches the current length with no notes out
  of range

#### Scenario: Undo restores the previous pattern

- **WHEN** the user undoes after pressing Random
- **THEN** the exact previous drum and synth notes return for all lines and storage agrees

#### Scenario: Other lines untouched

- **WHEN** a second synth line has notes and the user randomizes the first
- **THEN** the second line keeps its notes and all line settings remain unchanged
