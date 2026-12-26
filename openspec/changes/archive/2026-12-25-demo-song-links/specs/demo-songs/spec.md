# Spec Delta

## ADDED Requirements

### Requirement: Direct demo song links

Opening the app with `#song=<id>` (or `?song=<id>`) where `<id>` is a built-in demo song
id SHALL load that song's complete session immediately, save it to local storage, and keep
the URL usable for sharing. Unknown ids SHALL be ignored and fall back to the normal
restore flow. Changing the hash to a valid `#song=<id>` in the same tab SHALL load that
song as an undoable edit.

#### Scenario: Open a trap-night link

- **WHEN** the page is opened at `#song=trap-night`
- **THEN** the app shows the Trap Night session (142 BPM, 16 steps, two synth lines) and
  stores it as the current session

#### Scenario: Unknown song id

- **WHEN** the page is opened at `#song=does-not-exist`
- **THEN** the app falls back to the saved session or defaults without errors

#### Scenario: Hash change loads the song

- **WHEN** the hash changes to `#song=neon-drive` in an open tab
- **THEN** the 32-step Neon Drive session loads and Undo can restore the previous state
