# fill-armed Specification

## Purpose

Give every loop an optional performance fill on its last beat, persisted across reloads and toggleable from the header.

## Requirements

### Requirement: Fill toggle

The header SHALL include a Fill button with aria-pressed persisted in
`groovebox/fill-armed`; when armed, playback SHALL add snare/snare/tom/snare+tom hits on
the last 4 steps with small timing offsets.

#### Scenario: Toggle Fill

- **WHEN** Fill is clicked and the page reloads
- **THEN** aria-pressed stays true
