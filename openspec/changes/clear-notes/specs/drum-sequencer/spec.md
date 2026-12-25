# Spec Delta

## ADDED Requirements

### Requirement: Clear all notes

The interface SHALL provide a Clear control that turns every active step off in all drum
voices and all synth lines while keeping the step count, synth lines and their settings,
the selected line, tempo and swing. Clearing SHALL be recorded as one undoable history
entry.

#### Scenario: Clear an active pattern

- **WHEN** the user presses Clear with active drum and synth notes
- **THEN** every drum and synth cell becomes inactive, the grid and storage show no
  active steps, and all settings stay as they were

#### Scenario: Undo a clear

- **WHEN** the user undoes after pressing Clear
- **THEN** all previously active notes on every line return and are persisted
