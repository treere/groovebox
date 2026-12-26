# sample-import Specification

## Purpose

Let users replace any drum voice with their own audio sample and trim it.

## Requirements

### Requirement: Sample import and trim

The Samples menu SHALL let the user pick a drum voice, import an audio file, trim start
and end (0–100%, start < end) and clear the sample. Sample audio SHALL be stored in
IndexedDB; metadata (`id`, `name`, `start`, `end`) SHALL persist in storage v18 and
survive reload.

#### Scenario: Import and trim a kick sample

- **WHEN** a WAV file is imported for Kick and start is set to 20%
- **THEN** the sample name shows the file name, start is 20%, and both survive reload

### Requirement: Sample playback and fallback

Playback and WAV/stems export SHALL use the sample buffer with velocity, pan, reverb send
and trim when available, and SHALL fall back to the synthesized voice if the audio data
is missing (e.g. shared session or cleared IndexedDB).

#### Scenario: Missing audio falls back to synthesis

- **WHEN** a session references a sample id that is not in IndexedDB
- **THEN** the drum voice still plays using the synthesized engine
