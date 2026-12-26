# Spec Delta

## ADDED Requirements

### Requirement: Duplicate synth line

The interface SHALL provide a Duplicate control that copies the selected synth line's
notes and sound settings (waveform, cutoff, octave, decay) into a new line inserted after
it. The new line SHALL be selected, unmuted and not soloed, and the action SHALL be one
undo entry.

#### Scenario: Duplicate a line with notes

- **WHEN** the user presses Duplicate on a line with notes and custom settings
- **THEN** a new tab appears next to it with identical notes and settings, selected,
  unmuted and not soloed

#### Scenario: Undo a duplicate

- **WHEN** the user undoes after pressing Duplicate
- **THEN** the copied line is removed and the original line is selected again

#### Scenario: Duplicate respects the step count

- **WHEN** the step count is 8 or 32 and a line is duplicated
- **THEN** the copy has the same number of steps and matches the current grid length
