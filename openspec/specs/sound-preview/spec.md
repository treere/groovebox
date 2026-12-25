# sound-preview Specification

## Purpose

Lets the user audition drum voices and synth notes directly from the grid, so pitches and
sounds can be checked without running the transport.

## Requirements

### Requirement: Preview on step activation

Activating an inactive step cell SHALL play that cell's sound immediately — the drum
voice for a drum row, or the note for a synth row using the selected line's waveform and
cutoff — without starting or stopping playback. Deactivating an active cell SHALL NOT
produce sound.

#### Scenario: Activating a drum step previews its voice

- **WHEN** the user clicks an inactive drum cell while playback is stopped
- **THEN** the cell becomes active and its drum voice sounds once right away

#### Scenario: Activating a synth step previews its note

- **WHEN** the user clicks an inactive synth cell while playback is stopped
- **THEN** the cell becomes active and the note for that pitch sounds with the selected
  line's waveform and cutoff

#### Scenario: Deactivating a step is silent

- **WHEN** the user clicks an active cell
- **THEN** the cell becomes inactive and no preview sound is produced

#### Scenario: Preview does not stop playback

- **WHEN** the user activates a cell while playback is running
- **THEN** the preview sounds and the transport keeps running from where it was

### Requirement: Preview from row labels

Clicking a row label SHALL play a preview: a drum voice for a drum row label, or a synth
note for a pitch label using the selected line's waveform and cutoff.

#### Scenario: Drum label previews its voice

- **WHEN** the user clicks a drum row label
- **THEN** that drum voice sounds once without changing any step

#### Scenario: Pitch label previews its note

- **WHEN** the user clicks a synth pitch row label
- **THEN** that pitch sounds once with the selected line's waveform and cutoff without
  changing any step
