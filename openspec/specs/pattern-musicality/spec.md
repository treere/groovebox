# pattern-musicality Specification

## Purpose

Make synth lines more musical with chord intervals and persistent per-step note lengths.

## Requirements

### Requirement: Synth chord mode

Each synth line SHALL have a chord mode (off, major, minor, fifth) selectable in Shape;
playback SHALL trigger root + chord intervals and persist/encode the mode.

#### Scenario: Minor chord persists

- **WHEN** Chord is set to Minor and the page reloads
- **THEN** the Shape select still shows Minor

### Requirement: Persistent note length

Per-step note lengths (0.5, 1, 2, 4) SHALL persist in storage v20 and share links and
drive the synth gate (1 = natural decay).

#### Scenario: Note length survives reload

- **WHEN** an active synth step gets length 2 and the page reloads
- **THEN** the stored session contains noteLength 2
