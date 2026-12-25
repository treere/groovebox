# Spec Delta

## ADDED Requirements

### Requirement: Synth line octave range

Each synth line SHALL have an octave shift from −2 to +2, default 0. The shift SHALL move
the pitch labels of the grid, the previews from cells and pitch labels, and the
playback notes for that line by that many octaves (12 semitones each), independently per
line.

#### Scenario: Shift a line down an octave

- **WHEN** the user sets the selected line's octave to −1
- **THEN** the pitch labels change from C4…B4 to C3…B3 and its stored notes sound one
  octave lower in playback and preview

#### Scenario: Octave is per line

- **WHEN** one line is at octave −2 and the user selects another line
- **THEN** the octave control shows that line's own value and changing it does not affect
  the first line

#### Scenario: Default octave

- **WHEN** a new synth line is added or a session without octave data is loaded
- **THEN** the line uses octave 0 and the grid labels are C4…B4

### Requirement: Synth envelope decay

Each synth line SHALL have a decay control from 0.05 to 1.2 seconds, default 0.25 s. Notes
triggered afterwards from that line SHALL decay to silence over the configured decay
time.

#### Scenario: Longer decay

- **WHEN** the user raises the decay slider on the selected line
- **THEN** notes triggered afterwards ring for the new decay time while other lines keep
  their own decay

#### Scenario: Decay control follows the selected line

- **WHEN** the user switches line tabs
- **THEN** the decay slider and its readout show the selected line's value

## MODIFIED Requirements

### Requirement: Synth voice controls

The synth SHALL expose waveform, lowpass cutoff, octave and decay controls for the
selected line: a waveform selector (sine, triangle, sawtooth, square), a cutoff control
from 200 to 8000 Hz, an octave selector from −2 to +2 and a decay control from 0.05 to
1.2 s, with defaults sawtooth, 1200 Hz, 0 and 0.25 s for new lines.

#### Scenario: Waveform change

- **WHEN** the user selects a different waveform
- **THEN** notes triggered afterwards from that line use the new oscillator waveform while
  other lines keep their own

#### Scenario: Cutoff change

- **WHEN** the user moves the cutoff slider
- **THEN** notes triggered afterwards from that line use the new lowpass cutoff frequency

#### Scenario: Controls follow the selected line

- **WHEN** the user switches line tabs
- **THEN** the waveform selector, cutoff slider, octave selector and decay slider show the
  selected line's values
