# session-persistence Specification

## Purpose

Keeps the current pattern, synth lines, transport settings and length across reloads so
a session is never lost when the page is closed.

## Requirements

### Requirement: Session autosave and restore

The app SHALL save the editable session to browser local storage after every change and
restore it on the next load. The saved session SHALL include the step count, the drum
pattern, every synth line with its notes, waveform, cutoff, octave, decay, mute and solo
state, the selected synth line, the tempo, the swing value and the master volume.

#### Scenario: Restore after reload

- **WHEN** the user changes steps, notes, a synth line parameter or tempo and reloads the
  page
- **THEN** the same step count, drum and synth notes, waveform, cutoff, selected line,
  tempo and swing are shown again

#### Scenario: Synth lines survive reload

- **WHEN** the user adds a second synth line with notes and custom settings and reloads
- **THEN** both lines are restored with their own notes, waveform and cutoff and the same
  line is selected

#### Scenario: Saved while stopped

- **WHEN** the user edits while playback is stopped or running
- **THEN** the change is persisted without a save action

#### Scenario: Mute state survives reload

- **WHEN** a synth line is muted and the page reloads
- **THEN** that line is restored muted and its tab shows the muted state

#### Scenario: Version 1 save still loads

- **WHEN** local storage holds a version 1 session without mute fields
- **THEN** the session is restored with every synth line unmuted

#### Scenario: Version 2 save still loads

- **WHEN** local storage holds a version 2 session without octave or decay fields
- **THEN** the session is restored with every synth line at octave 0 and decay 0.25 s

#### Scenario: Octave and decay survive reload

- **WHEN** a synth line uses a non-default octave and decay and the page reloads
- **THEN** the line keeps the same octave and decay, the grid labels reflect the octave
  and the controls show both values

#### Scenario: Solo and volume survive reload

- **WHEN** a synth line is soloed and the master volume is changed, then the page reloads
- **THEN** the line is restored soloed with its highlighted tab and the volume slider and
  master gain use the saved value

#### Scenario: Version 3 save still loads

- **WHEN** local storage holds a version 3 session without solo or volume fields
- **THEN** the session is restored with every synth line not soloed and volume at 80%


### Requirement: Safe fallback on invalid storage

When local storage is empty, unreadable or holds data that does not match the expected
shape, the app SHALL start with default settings and an empty pattern instead of failing.

#### Scenario: Corrupt stored payload

- **WHEN** the stored value is malformed JSON or has invalid fields
- **THEN** the app loads with 16 steps, 120 BPM, 0% swing, empty pattern and a default
  synth line, with no console errors

#### Scenario: Missing stored payload

- **WHEN** local storage has no entry for the app
- **THEN** the app starts with the default session without writing anything until the
  first change


### Requirement: Synth shaping fields persist

The saved session SHALL store each synth line's attack, resonance, level and transpose
values alongside the existing settings; older versions SHALL load them with defaults
(attack 0.005 s, resonance 0.7, level 100%, transpose 0).

#### Scenario: Shaping values survive reload

- **WHEN** a synth line uses non-default attack, resonance, level and transpose and the
  page reloads
- **THEN** the controls and sound show the same values and storage contains them

#### Scenario: Version 5 save still loads

- **WHEN** local storage holds a version 5 session without shaping fields
- **THEN** the session loads with attack 0.005 s, resonance 0.7, level 100% and transpose 0


### Requirement: Arp mode persists

The saved session SHALL store each synth line's arpeggiator mode with the other line
settings; older versions SHALL load it as `off`.

#### Scenario: Arp mode survives reload

- **WHEN** a line's arp mode is set to `down` and the page reloads
- **THEN** the Arp selector shows `down` and playback arpeggiates descending

#### Scenario: Version 6 save still loads

- **WHEN** local storage holds a version 6 session without arp fields
- **THEN** every synth line loads with arp `off`

