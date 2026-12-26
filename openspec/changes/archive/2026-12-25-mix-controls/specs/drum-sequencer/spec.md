# Spec Delta

## ADDED Requirements

### Requirement: Master volume

The interface SHALL provide a master volume control from 0% to 100%, starting at 80%,
that adjusts the output gain immediately for live playback and previews and is used as the
gain of the exported WAV. The value SHALL be persisted with the session.

#### Scenario: Volume changes output gain

- **WHEN** the user moves the volume slider while playback or previews are active
- **THEN** the master gain follows the selected percentage immediately and the readout
  shows it

#### Scenario: Zero volume silences export

- **WHEN** volume is set to 0% and the user exports a WAV with an active pattern
- **THEN** the downloaded file has the correct duration and header but all samples are zero

#### Scenario: Volume survives reload

- **WHEN** the user sets volume to a non-default value and reloads the page
- **THEN** the slider and readout show that value again and the master gain uses it
