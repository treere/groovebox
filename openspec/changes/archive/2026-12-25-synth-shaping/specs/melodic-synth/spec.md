# Spec Delta

## ADDED Requirements

### Requirement: Synth envelope attack

Each synth line SHALL have an attack control from 0.001 to 0.5 seconds (default 0.005 s)
setting the linear rise from silence to peak before the decay; notes triggered afterwards
SHALL use that attack time independently per line.

#### Scenario: Longer attack

- **WHEN** the user raises the attack slider and previews a note
- **THEN** the gain rises over the new attack time before decaying and other lines keep
  their attack

#### Scenario: Attack follows the selected line

- **WHEN** the user switches synth line tabs
- **THEN** the attack slider and readout show the selected line's value

### Requirement: Synth filter resonance and level

Each synth line SHALL have a resonance control from 0.1 to 12 (default 0.7) applied to its
lowpass filter Q and a level control from 0% to 100% (default 100%) scaling its note peak
gain independently per line.

#### Scenario: Resonance changes the filter

- **WHEN** the user sets resonance on a line and previews a note
- **THEN** the filter Q uses the configured value while other lines keep theirs

#### Scenario: Level scales the line

- **WHEN** the user lowers the level slider on a line
- **THEN** notes of that line play proportionally quieter and a zero level produces
  silence without errors

### Requirement: Synth semitone transpose

Each synth line SHALL have a transpose control from −12 to +12 semitones (default 0) that
shifts the grid's pitch labels, previews, playback and export in addition to the octave
shift, independently per line.

#### Scenario: Transpose shifts labels and sound

- **WHEN** the user sets transpose to +3 on a C4 line
- **THEN** the bottom label becomes D#3 at octave −1 or D#4 at octave 0 and notes sound
  three semitones higher

#### Scenario: Transpose is per line

- **WHEN** two lines have different transpose values
- **THEN** each line's labels and notes use its own transpose

## MODIFIED Requirements

### Requirement: Synth voice controls

The synth SHALL expose waveform, lowpass cutoff, resonance, attack, decay, level, octave
and transpose controls for the selected line: waveform selector (sine, triangle, sawtooth,
square), cutoff 200–8000 Hz, resonance 0.1–12, attack 0.001–0.5 s, decay 0.05–1.2 s, level
0–100%, octave −2…+2 and transpose −12…+12, with defaults sawtooth, 1200 Hz, 0.7, 0.005 s,
0.25 s, 100%, 0 and 0.

#### Scenario: Waveform change

- **WHEN** the user selects a different waveform
- **THEN** notes triggered afterwards from that line use the new oscillator waveform while
  other lines keep their own

#### Scenario: Cutoff change

- **WHEN** the user moves the cutoff slider
- **THEN** notes triggered afterwards from that line use the new lowpass cutoff frequency

#### Scenario: Controls follow the selected line

- **WHEN** the user switches line tabs
- **THEN** the waveform, cutoff, resonance, attack, decay, level, octave and transpose
  controls show the selected line's values
