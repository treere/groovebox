# drum-mix Specification

## Purpose

Balance and isolate drum voices independently from the synth lines.

## Requirements

### Requirement: Per-voice drum mix

Each drum voice SHALL have muted, solo and volume (0–100%, default 100%) settings stored
in the pattern. A voice is audible when no voice is soloed and it is not muted, or when it
is soloed; volume scales its gain in preview, live playback and WAV/stems export.

#### Scenario: Mute a voice

- **WHEN** Kick is muted
- **THEN** Kick hits are silent in playback and export while other voices keep playing

#### Scenario: Solo overrides mute

- **WHEN** Snare is soloed
- **THEN** only Snare is audible regardless of other voices' mute state

#### Scenario: Volume scales a voice

- **WHEN** Kick volume is set to 50%
- **THEN** Kick hits play at half gain and the value persists across reload and share links

### Requirement: Drum mix UI and persistence

The Drums section SHALL provide a Mix menu with Mute, Solo and volume controls per voice;
mix settings SHALL persist in sessions, share links and exports, with older sessions
defaulting to unmuted, unsoloed, 100% volume.

#### Scenario: Mix survives reload

- **WHEN** Kick is muted and its volume set to 50%, then the page reloads
- **THEN** the Mix menu shows Mute active and volume 50%
