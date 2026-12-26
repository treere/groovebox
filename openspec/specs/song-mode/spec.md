# song-mode Specification

## Purpose

Let users arrange longer songs from pattern slots with explicit repeat counts.

## Requirements

### Requirement: Song sections

A session SHALL hold an ordered list of song sections, each with a slot A–D and repeats
1–16 (max 32 sections). The Song menu SHALL allow adding a section, editing slot/repeats,
moving sections up/down, removing and clearing; every edit SHALL be undoable and persist
in storage v15/share links (`sg`). Older sessions default to an empty song.

#### Scenario: Add and reorder sections

- **WHEN** sections B×2 and C×1 are added and C is moved up
- **THEN** the order is C×1, B×2 and survives reload

### Requirement: Song playback and export

When the song has sections, playback SHALL play each section for its repeat count using
that slot's steps/BPM, then advance and loop the song; WAV, MIDI and stems export SHALL
expand the song into the chain sequence. When the song is empty, Chain SHALL be used.

#### Scenario: Song replaces chain

- **WHEN** a song with B×2 exists and playback runs
- **THEN** slot B plays twice before the next section, ignoring the Chain input
