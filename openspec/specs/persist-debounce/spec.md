# persist-debounce Specification

## Purpose

Reduce synchronous localStorage writes during continuous slider input without losing the latest state on change, navigation or tab hide.

## Requirements

### Requirement: Debounced slider persistence

Range input handlers SHALL schedule persistence at most every 120 ms; change, pagehide and
hidden visibilitychange SHALL flush pending writes immediately.

#### Scenario: Slider then reload

- **WHEN** a synth/effects slider is moved and the page reloads
- **THEN** the new value persists after reload
