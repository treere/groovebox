# Spec Delta

## ADDED Requirements

### Requirement: Metronome click

The transport SHALL include a Click toggle. While it is on, playback SHALL emit a short
metronome beep on every beat (steps 0, 4, 8, 12 …) with a higher accent on step 0 of the
loop, through the shared audio clock. The toggle SHALL NOT alter the pattern, history or
persisted session, and exported WAV files SHALL NOT contain the click.

#### Scenario: Click on an empty pattern

- **WHEN** playback runs with Click on and no active notes
- **THEN** a beep is heard at each beat, accented on the first beat of the loop

#### Scenario: Turning the click off

- **WHEN** the user toggles Click off during playback
- **THEN** subsequent beats produce no click while pattern sounds continue

#### Scenario: Export excludes the click

- **WHEN** a WAV is exported while Click is on
- **THEN** the file is byte-identical to the same export with Click off
