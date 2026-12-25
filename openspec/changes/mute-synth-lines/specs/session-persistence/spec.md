# Spec Delta

## MODIFIED Requirements

### Requirement: Session autosave and restore

The app SHALL save the editable session to browser local storage after every change and
restore it on the next load. The saved session SHALL include the step count, the drum
pattern, every synth line with its notes, waveform, cutoff and mute state, the selected
synth line, the tempo and the swing value.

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
