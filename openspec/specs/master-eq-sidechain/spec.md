# master-eq-sidechain Specification

## Purpose

Give the master bus basic tone shaping and a musical kick-triggered duck, persisted across reloads.

## Requirements

### Requirement: Master 3-band EQ

Live audio and WAV/stems export SHALL route the master through low/mid/high EQ bands
(±12 dB) before the limiter; controls SHALL persist in `groovebox/master-fx`.

#### Scenario: EQ persists

- **WHEN** EQ low 4, mid -3, high 2 are set and page reloads
- **THEN** controls show the same values

### Requirement: Live sidechain

With Sidechain > 0, each active kick step SHALL duck the master by up to 60% and recover
over ~180 ms.

#### Scenario: Sidechain setting persists

- **WHEN** Sidechain is 50% and page reloads
- **THEN** the control still reads 50
