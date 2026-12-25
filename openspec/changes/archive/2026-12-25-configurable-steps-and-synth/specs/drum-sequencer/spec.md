# Spec Delta

## REMOVED Requirements

### Requirement: 16-step grid editing

**Reason**: Replaced by configurable step count and the generic step grid requirement.

**Migration**: Use "Step grid editing", which behaves the same over the configured
number of steps.

## ADDED Requirements

### Requirement: Configurable step count

The interface SHALL let the user choose the number of steps between 8, 16 and 32,
starting at 16, and SHALL apply the chosen length to both drum and synth grids.

#### Scenario: Change step count

- **WHEN** the user chooses a different step count
- **THEN** both grids show that many step columns and the transport loops over that
  length

#### Scenario: Resize preserves existing steps

- **WHEN** the length changes
- **THEN** active steps inside the new range keep their state and newly exposed steps
  start inactive

### Requirement: Step grid editing

Each voice row SHALL present the configured number of step cells, and clicking or
tapping a cell SHALL toggle that step between active and inactive for that voice only.

#### Scenario: Toggle a step on

- **WHEN** the user clicks an inactive cell
- **THEN** the cell becomes active and visually distinct

#### Scenario: Toggle a step off

- **WHEN** the user clicks an active cell
- **THEN** the cell becomes inactive

#### Scenario: Rows are independent

- **WHEN** the user toggles a step in one row
- **THEN** no step in any other row changes

## MODIFIED Requirements

### Requirement: Loop playback with playhead

Pressing Play SHALL start a continuous loop over the configured number of steps,
sounding every active step on its voice at the scheduled time and highlighting the column
currently sounding. Pressing Stop SHALL halt playback and clear the playhead highlight.

#### Scenario: Play highlights the playing column

- **WHEN** playback is running
- **THEN** the column whose step is sounding is highlighted and advances through the
  configured steps

#### Scenario: Edits apply while playing

- **WHEN** the user toggles a step while playback is running
- **THEN** the change is heard from the next time that step is reached

#### Scenario: Stop halts playback

- **WHEN** the user presses Stop
- **THEN** no further steps sound and the playhead highlight disappears

#### Scenario: Length change applies while playing

- **WHEN** the user changes the step count while playback is running
- **THEN** subsequent steps loop over the new length without stopping playback

### Requirement: Preset patterns

The interface SHALL offer at least two preset patterns; choosing a preset SHALL replace
the active drum steps with that preset's 16-step pattern adapted to the configured step
count by truncating or repeating it.

#### Scenario: Load a preset

- **WHEN** the user chooses a preset
- **THEN** every drum row's active steps match that preset adapted to the current step
  count, replacing previous edits

#### Scenario: Preset on a non-16 step count

- **WHEN** the step count is 8 or 32 and the user chooses a preset
- **THEN** the first 8 steps are used or the 16-step pattern is repeated twice
