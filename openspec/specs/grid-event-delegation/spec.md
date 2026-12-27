# grid-event-delegation Specification

## Purpose

Reduce grid listener count and rebuild overhead by handling click and keydown at grid-container level while preserving interaction behaviour.

## Requirements

### Requirement: Delegated click and keydown

Drum/synth click and keydown SHALL be handled by listeners on their grid containers using
data-voice/data-pitch/data-step; pointer drag/long-press handlers remain per cell.

#### Scenario: Toggle and navigate

- **WHEN** a drum/synth cell is clicked or arrow-key navigated
- **THEN** behaviour matches previous per-cell handling (undo, velocity brush, selection)
