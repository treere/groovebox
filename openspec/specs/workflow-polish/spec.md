# workflow-polish Specification

## Purpose

Make everyday editing faster with reusable slots, saved sessions, shortcut help and a
light theme.

## Requirements

### Requirement: Slot copy and paste

The Session menu SHALL offer Copy slot and Paste slot; copy stores the active slot's
pattern, steps and BPM in localStorage; paste applies it to the active slot as one
undoable edit and updates grid/tempo controls.

#### Scenario: Paste into another slot

- **WHEN** slot A with a kick on step 0 is copied and pasted into slot B
- **THEN** slot B shows the kick on step 0

### Requirement: Named session library

The Session menu SHALL allow saving the current session under a name, loading it from a
select and deleting it; entries persist in localStorage and load through the storage
parser.

#### Scenario: Save and reload a session

- **WHEN** a session is saved as "Test session", modified, then selected from the library
- **THEN** the saved pattern is restored

### Requirement: Shortcuts overlay and theme toggle

Pressing `?` or clicking the `?` button SHALL show a shortcuts overlay closable with Esc,
the close button or backdrop click. The Theme button SHALL toggle light/dark mode and
persist the choice.

#### Scenario: Theme persists

- **WHEN** the user toggles the theme to light and reloads
- **THEN** `html[data-theme="light"]` is still set
