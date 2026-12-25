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

The synth SHALL expose waveform and lowpass cutoff controls for the selected line: a
waveform selector (sine, triangle, sawtooth, square) and a cutoff control from 200 to
8000 Hz, with defaults sawtooth and 1200 Hz for new lines.

#### Scenario: Waveform change

- **WHEN** the user selects a different waveform
- **THEN** notes triggered afterwards from that line use the new oscillator waveform while
  other lines keep their own

#### Scenario: Cutoff change

- **WHEN** the user moves the cutoff slider
- **THEN** notes triggered afterwards from that line use the new lowpass cutoff frequency

#### Scenario: Controls follow the selected line

- **WHEN** the user switches line tabs
- **THEN** the waveform selector and cutoff slider show the selected line's values


### Requirement: Synth playback

Active synth notes from every line SHALL sound on their step at the scheduled time
through a polyphonic synth voice with that line's waveform and cutoff, alongside the drum
voices, and the playhead SHALL also highlight the playing synth column of the selected
line.

#### Scenario: Synth plays with drums

- **WHEN** playback reaches a step with active synth notes
- **THEN** each active note from every line triggers the synth voice at that step's time
  while active drum steps sound as before

#### Scenario: Playhead covers synth grid

- **WHEN** playback is running
- **THEN** the synth cells in the sounding column of the selected line are highlighted and
  cleared on Stop

#### Scenario: Lines stay independent while playing

- **WHEN** the user edits notes on one line while playback is running
- **THEN** only that line changes and the other lines keep sounding as before


### Requirement: Multiple synth lines

The synth SHALL support multiple independently editable lines. The interface SHALL show
tabs to select one visible line, an Add control to create a line with empty steps and
default synth settings, and a Remove control for the selected line that is unavailable
when only one line remains. Switching tabs SHALL show that line's notes, waveform and
cutoff in the single visible grid, while all lines keep playing together.

#### Scenario: Add a synth line

- **WHEN** the user presses Add with steps configured
- **THEN** a new empty line is created with default waveform and cutoff, becomes the
  selected line, and all existing lines keep their notes

#### Scenario: Switch between lines

- **WHEN** the user selects another line tab
- **THEN** the grid and the waveform and cutoff controls show that line, and toggling a
  note edits only that line

#### Scenario: Remove a synth line

- **WHEN** more than one line exists and the user presses Remove
- **THEN** the selected line is deleted, another line becomes selected, and Remove is no
  longer available if one line remains

#### Scenario: All lines play together

- **WHEN** playback reaches a step with active notes in several lines
- **THEN** all active notes from every line sound together at that step's time using each
  line's waveform and cutoff


### Requirement: Mute synth lines

Each synth line SHALL have a mute state toggled from a Mute control that applies to the
selected line. A muted line SHALL keep its notes and settings visible and editable and
SHALL produce no sound during playback, while previews triggered from its cells or pitch
labels still sound. Mute SHALL be independent per line.

#### Scenario: Mute the selected line

- **WHEN** the user presses Mute on the selected line during playback
- **THEN** that line stops contributing notes at the next scheduled step while other
  lines keep playing and the line's notes stay unchanged

#### Scenario: Unmute restores playback

- **WHEN** the user presses Mute again on the same line while playback is running
- **THEN** its active notes sound again from the next scheduled step

#### Scenario: Mute is per line

- **WHEN** one line is muted and the user selects another line
- **THEN** the Mute control reflects the other line's own state and toggling it does not
  change the first line

#### Scenario: Preview still works when muted

- **WHEN** the selected line is muted and the user activates a cell or clicks a pitch
  label
- **THEN** the preview sound is heard even though the line is muted during playback

