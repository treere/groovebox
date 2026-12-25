# melodic-synth Specification

## Purpose

A built-in melodic synth with its own note grid, played by the same transport and
length as the drum sequencer so a bassline or riff can sit alongside the drums.

## Requirements

### Requirement: Synth note grid

The interface SHALL show a synth grid of 12 chromatic pitches (C4 to B4) by the
configured number of steps, where clicking or tapping a cell toggles a note and several
notes may sound on the same step.

#### Scenario: Toggle a synth note

- **WHEN** the user clicks an inactive synth cell
- **THEN** that pitch becomes active on that step and visually distinct, without changing
  other cells

#### Scenario: Polyphonic step

- **WHEN** two or more pitches are active on the same step
- **THEN** all of them sound together when that step plays

#### Scenario: Grid follows step count

- **WHEN** the user changes the step count
- **THEN** the synth grid shows the new number of step columns, keeping notes inside the
  new range

### Requirement: Synth voice controls

The synth SHALL expose a waveform selector (sine, triangle, sawtooth, square) and a
lowpass cutoff control from 200 to 8000 Hz, starting at sawtooth and 1200 Hz.

#### Scenario: Waveform change

- **WHEN** the user selects a different waveform
- **THEN** notes triggered afterwards use that oscillator waveform

#### Scenario: Cutoff change

- **WHEN** the user moves the cutoff slider
- **THEN** notes triggered afterwards use the new lowpass cutoff frequency

### Requirement: Synth playback

Active synth notes SHALL sound on their step at the scheduled time through a
polyphonic synth voice, alongside the drum voices, and the playhead SHALL also highlight
the playing synth column.

#### Scenario: Synth plays with drums

- **WHEN** playback reaches a step with active synth notes
- **THEN** each active note triggers the synth voice at that step's time while active
  drum steps sound as before

#### Scenario: Playhead covers synth grid

- **WHEN** playback is running
- **THEN** the synth cells in the sounding column are highlighted and cleared on Stop
