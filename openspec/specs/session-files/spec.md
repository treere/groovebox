# session-files Specification

## Purpose

Makes sessions portable as JSON files that can be exported, backed up and imported on any
device with strict validation.

## Requirements

### Requirement: Export session JSON

The interface SHALL provide an Export JSON control that downloads a
`drum-machine-session.json` file containing the current versioned session (steps, tempo,
swing, volume, selected line and full pattern with all synth lines).

#### Scenario: Download a session file

- **WHEN** the user presses Export JSON
- **THEN** a file named `drum-machine-session.json` downloads containing valid JSON in
  the storage payload shape with the current values

#### Scenario: Exported file can be imported

- **WHEN** the downloaded file is later imported
- **THEN** the session is restored with the same steps, tempo, volume, drums and synth
  lines

### Requirement: Import session JSON

The interface SHALL provide an Import control that accepts a JSON file, validates it with
the session parser and, when valid, replaces the current session including settings,
persists it and resets undo/redo history. Invalid files SHALL leave the current session
unchanged and show a temporary `Import failed` label; successful imports SHALL show
`Imported!`.

#### Scenario: Import a valid session file

- **WHEN** the user selects a valid exported JSON file
- **THEN** the grid, controls and saved storage match the file, Undo/Redo are disabled and
  the button briefly shows `Imported!`

#### Scenario: Import an invalid file

- **WHEN** the user selects malformed JSON or a payload failing validation
- **THEN** the current session stays unchanged and the button briefly shows `Import failed`
