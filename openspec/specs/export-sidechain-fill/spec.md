# export-sidechain-fill Specification

## Purpose

Make offline WAV/stems export include the same sidechain duck and last-beat drum fill heard during live playback.

## Requirements

### Requirement: Export sidechain and fill

RenderOptions SHALL accept sidechain (0–1) and fill boolean; master SHALL pass through a
duck gain before EQ/limiter; kick steps duck it; last 4 steps add snare/tom fill hits.

#### Scenario: Export with fill + sidechain

- **WHEN** Fill is armed, Sidechain 60% and WAV is exported
- **THEN** the WAV downloads successfully with the extra fill/duck scheduled
