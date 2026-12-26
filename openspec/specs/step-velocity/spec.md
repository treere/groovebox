# step-velocity Specification

## Purpose

Give drum and synth steps three loudness levels so patterns can carry accents and ghost
notes, editable from mouse and touch.

## Requirements

### Requirement: Velocity brush

The toolbar SHALL expose a Velocity brush with `Normal`, `Accent` and `Ghost` options
(default `Normal`). In Normal, clicking a cell toggles it on/off at normal velocity; in
Accent or Ghost, clicking applies that level to the cell (clicking a cell already at that
level turns it off). Drag painting uses the current brush when switching cells on.

#### Scenario: Click with accent brush

- **WHEN** the brush is Accent and the user clicks an empty drum cell
- **THEN** the cell becomes active, styled as accent and stored with level 1

#### Scenario: Normal click still toggles

- **WHEN** the brush is Normal and the user clicks an active normal cell
- **THEN** the cell turns off

#### Scenario: Clicking same level turns off

- **WHEN** the brush is Ghost and the user clicks an active ghost cell
- **THEN** the cell turns off

### Requirement: Velocity affects loudness

Accent cells SHALL sound at 1.4× the normal gain and ghost cells at 0.45× in preview,
live playback and WAV export, independently per drum row and synth pitch row.

#### Scenario: Accent is louder than ghost

- **WHEN** the same voice is played as accent and as ghost
- **THEN** the accent hit's gain is higher than the normal hit and the ghost hit's gain is
  lower

#### Scenario: Synth note velocity

- **WHEN** a synth cell has accent level
- **THEN** the note peak gain is 1.4× the normal peak for that line and level

### Requirement: Velocity visuals and persistence

Active cells SHALL show velocity visually (accent highlighted, ghost dimmed) and velocity
levels SHALL persist in sessions, share links and exports; older sessions load normal.

#### Scenario: Reload keeps velocity

- **WHEN** a drum accent and a synth ghost are set and the page reloads
- **THEN** the cells show their accent/ghost styles and values

#### Scenario: Version 7 session loads normal

- **WHEN** a session without velocity data is loaded
- **THEN** all cells default to normal velocity
