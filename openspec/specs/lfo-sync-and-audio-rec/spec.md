# lfo-sync-and-audio-rec Specification

## Purpose

Allow LFO modulation locked to the song tempo and quick capture of the live performance as a downloadable WebM file.

## Requirements

### Requirement: Tempo-synced LFO

Each synth line SHALL support LFO sync Off/1/4/1/8/1/16; playback SHALL compute rate from
BPM (bpm/60 divided by 1, 2, 4); selection SHALL persist and rate control disable while
synced.

#### Scenario: LFO 1/8 persists

- **WHEN** LFO target Cutoff, LFO sync 1/8 are set and page reloads
- **THEN** the sync select still reads 1/8

### Requirement: Live audio recording

Session menu SHALL offer Record audio; starting records the master stream via
MediaRecorder; stopping SHALL download `groovebox-recording.webm`.

#### Scenario: Record and stop

- **WHEN** Record audio is clicked twice
- **THEN** a WebM download is triggered
