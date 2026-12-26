# demo-songs Specification

## Purpose

Give first-time users playable example arrangements and project documentation so the
drum machine can be understood and explored without building a pattern from scratch.

## Requirements

### Requirement: Built-in demo songs

The toolbar SHALL provide a `Song…` dropdown listing built-in demo songs (Neon Drive, Boom
Bap Lounge, Acid Warehouse, Trap Night). Choosing a song SHALL load its complete session
(steps, BPM, swing, volume, drum pattern and all synth lines) as a single undoable edit
and reset the dropdown to its placeholder.

#### Scenario: Load a demo song

- **WHEN** the user selects Neon Drive from the Song dropdown
- **THEN** the grid, synth line tabs, tempo, swing and step count show that song, the
  dropdown resets to the placeholder and playback sounds the arrangement

#### Scenario: Undo a demo song load

- **WHEN** the user undoes after loading a demo song
- **THEN** the previous pattern, tempo, swing, volume, step count and active line return

### Requirement: Demo songs use distinct sections

The built-in songs SHALL cover different styles and features: Neon Drive is a 32-step
synthwave arrangement with three synth lines (bass, arpeggiated lead, pad); Boom Bap
Lounge uses swing and an arpeggiated keys line; Acid Warehouse uses a high-resonance
sawtooth bass and descending stabs; Trap Night uses fast hi-hats and a descending bell
arpeggio.

#### Scenario: Neon Drive has 32 steps and three lines

- **WHEN** Neon Drive is loaded
- **THEN** the step count is 32 and the Synth section shows three line tabs with bass,
  arp and pad settings

### Requirement: Bundled example sessions

The repository SHALL include one importable session JSON file per demo song under
`examples/`, matching the song loaded in the app, so users can also load them via Session
→ Import.

#### Scenario: Import an example file

- **WHEN** the user imports `examples/neon-drive.json` through Session → Import
- **THEN** the session loads with the same drums, synth lines, tempo and step count as the
  built-in Neon Drive song

### Requirement: Project README

The repository SHALL include `README.md` documenting the feature set, quick start,
interface sections, keyboard shortcuts, synth parameters, demo songs, session file format,
architecture and the OpenSpec development workflow.

#### Scenario: README covers quick start and controls

- **WHEN** a reader opens README.md
- **THEN** it explains how to install and run the app, how the transport, Drums, Synth and
  Session sections are organized, and lists Space / Ctrl+Z shortcuts and demo songs
