# Spec Delta

## ADDED Requirements

### Requirement: Solo synth lines

Each synth line SHALL have a solo state toggled from a Solo control that applies to the
selected line. When at least one line is soloed, only soloed lines SHALL produce sound
during playback (their mute state is ignored); when no line is soloed, unmuted lines
sound. Soloed line tabs SHALL be visually highlighted, previews SHALL still sound, and
solo SHALL be independent per line.

#### Scenario: Solo silences other lines

- **WHEN** the user solos one line while playback is running
- **THEN** only that line's active notes sound from the next scheduled step while the
  other lines stay silent without losing notes

#### Scenario: Solo overrides mute on the soloed line

- **WHEN** a line is muted and the user solos it
- **THEN** its notes sound while solo is active

#### Scenario: Un-solo restores normal mixing

- **WHEN** the last soloed line is un-soloed
- **THEN** every unmuted line sounds again and muted lines stay silent

#### Scenario: Solo is per line and persisted

- **WHEN** one line is soloed, the user selects another line and reloads
- **THEN** the Solo control reflects the selected line's own state and the soloed line is
  restored after reload

## MODIFIED Requirements

### Requirement: Synth playback

Active synth notes from every audible line (unmuted when no solo is active, soloed when
any solo is active) SHALL sound on their step at the scheduled time through a polyphonic
synth voice with that line's waveform, cutoff, octave and decay, alongside the drum
voices, and the playhead SHALL also highlight the playing synth column of the selected
line.

#### Scenario: Synth plays with drums

- **WHEN** playback reaches a step with active synth notes
- **THEN** each active note from every audible line triggers the synth voice at that
  step's time while active drum steps sound as before

#### Scenario: Playhead covers synth grid

- **WHEN** playback is running
- **THEN** the synth cells in the sounding column of the selected line are highlighted and
  cleared on Stop

#### Scenario: Lines stay independent while playing

- **WHEN** the user edits notes on one line while playback is running
- **THEN** only that line changes and the other lines keep sounding as before
