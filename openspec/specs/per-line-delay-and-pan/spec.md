# per-line-delay-and-pan Specification

## Purpose

Give each synth line control over its echo send and each drum voice a stereo position.

## Requirements

### Requirement: Per-line delay send

Each synth line SHALL have a delay send (0–100%, default 100%) that scales how much of its
notes reaches the global echo bus, independently of the global echo mix/time/feedback; the
send SHALL apply in preview, live playback, WAV and stems export.

#### Scenario: Dry line bypasses echo

- **WHEN** a line has delay send 0% and the global echo mix is above 0
- **THEN** that line's notes are not sent to the echo bus while other lines keep their send

### Requirement: Per-voice drum pan

Each drum voice SHALL have a pan value (-100 left to +100 right, default 0 center) using
stereo panning in preview, playback and export; the Mix menu SHALL show a pan slider per
voice and persist it in sessions/share links (legacy sessions default to center).

#### Scenario: Pan Kick left

- **WHEN** Kick pan is set to -50% and the page reloads
- **THEN** the Mix menu shows -50 and Kick hits are panned left
