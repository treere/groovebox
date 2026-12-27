# share-player-and-remix Specification

## Purpose

Let recipients play a shared loop without loading the editor, and let visitors open demo songs in Simple mode with one click.

## Requirements

### Requirement: Shared loop player

`player.html` SHALL decode the session hash, render a looping WAV with the session
settings, enable Play/Pause, link to `app.html#…`, and show a friendly message if no
session is present.

#### Scenario: No session

- **WHEN** `player.html` is opened without a share hash
- **THEN** it reports "No shared session"

### Requirement: Remix links

Example cards SHALL include a Remix link to `app.html?simple=1#song=<id>`; the app SHALL
enable Simple mode when `simple=1`.

#### Scenario: Remix Trap Night

- **WHEN** `/app.html?simple=1#song=trap-night` loads
- **THEN** Simple mode toggle is pressed
