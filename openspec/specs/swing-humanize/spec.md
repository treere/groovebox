# swing-humanize Specification

## Purpose

Add musical micro-timing to swung patterns, consistently in live playback and offline WAV export.

## Requirements

### Requirement: Deterministic swing humanize

`swingHumanizeOffset` SHALL return 0 when swing is 0 and a deterministic offset within
±4% of a step (scaled by swing/100) otherwise; `stepTime`, Scheduler and render SHALL add
it to step times.

#### Scenario: Swing 60 humanize

- **WHEN** swing is 60 and step 3 is scheduled twice
- **THEN** the offset is the same and non-zero
