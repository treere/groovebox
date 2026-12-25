# Spec Delta

## ADDED Requirements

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
