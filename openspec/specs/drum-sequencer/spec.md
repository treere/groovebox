# drum-sequencer Specification

## Purpose

A browser drum machine: a 16-step grid where the user toggles synthesized drum hits and
plays them back in a loop with adjustable tempo and swing.

## Requirements

### Requirement: Six synthesized drum voices

The system SHALL provide six drum voices — kick, snare, clap, closed hat, open hat and
tom — generated live with the Web Audio API, with no audio sample files loaded.

#### Scenario: Grid shows all voices

- **WHEN** the app finishes loading
- **THEN** the step grid shows one labeled row for each of the six voices

#### Scenario: Active step triggers its voice

- **WHEN** playback reaches an active step in a voice row
- **THEN** the synthesizer for that voice produces sound at that step's time

### Requirement: 16-step grid editing

Each voice row SHALL present 16 step cells, and clicking or tapping a cell SHALL toggle
that step between active and inactive for that voice only.

#### Scenario: Toggle a step on

- **WHEN** the user clicks an inactive cell
- **THEN** the cell becomes active and visually distinct

#### Scenario: Toggle a step off

- **WHEN** the user clicks an active cell
- **THEN** the cell becomes inactive

#### Scenario: Rows are independent

- **WHEN** the user toggles a step in one row
- **THEN** no step in any other row changes

### Requirement: Loop playback with playhead

Pressing Play SHALL start a continuous loop over the 16 steps, sounding every active step
on its voice at the scheduled time and highlighting the column currently sounding. Pressing
Stop SHALL halt playback and clear the playhead highlight.

#### Scenario: Play highlights the playing column

- **WHEN** playback is running
- **THEN** the column whose step is sounding is highlighted and advances through the 16 steps

#### Scenario: Edits apply while playing

- **WHEN** the user toggles a step while playback is running
- **THEN** the change is heard from the next time that step is reached

#### Scenario: Stop halts playback

- **WHEN** the user presses Stop
- **THEN** no further steps sound and the playhead highlight disappears

### Requirement: Tempo control

The interface SHALL expose a tempo control from 40 to 240 BPM, starting at 120 BPM, where
one step is a sixteenth note whose duration is derived from the current BPM.

#### Scenario: Change tempo while playing

- **WHEN** playback is running and the user changes the tempo
- **THEN** subsequent steps are spaced according to the new BPM

### Requirement: Swing control

The interface SHALL expose a swing control from 0% to 100%, starting at 0%, that delays
every odd-indexed step (the second sixteenth of each eighth-note pair) by a fraction of
the step duration.

#### Scenario: Swing 0% is straight

- **WHEN** swing is 0%
- **THEN** every step is spaced by the same step duration

#### Scenario: Swing delays odd steps

- **WHEN** swing is above 0%
- **THEN** each odd-indexed step sounds later than its straight position by half the
  swing percentage of one step duration, while even-indexed steps stay on the grid

### Requirement: Preset patterns

The interface SHALL offer at least two preset patterns; choosing a preset SHALL replace
the active steps of all rows with that preset's pattern.

#### Scenario: Load a preset

- **WHEN** the user chooses a preset
- **THEN** every row's active steps match that preset, replacing previous edits

### Requirement: Audio unlocked by user gesture

The app SHALL NOT attempt to produce sound before a user gesture; the first click or tap
on a playback control SHALL create or resume the audio context.

#### Scenario: First Play starts audio

- **WHEN** the user presses Play for the first time
- **THEN** the audio context is running and the first step sounds without a reload
