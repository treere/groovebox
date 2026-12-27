# onboarding-tour Specification

## Purpose

Guide first-time users through creating a beat, pressing Play and loading an example, without blocking returning users.

## Requirements

### Requirement: First-run tour

On first visit (no `groovebox/tour-done` key) the studio SHALL show a 3-step tour with
spotlight ring for `.grid`, `.play` and the Demo song select, Next/Done/Skip controls,
progress label and Escape close; finishing SHALL set the key to `1`.

#### Scenario: Walk through tour

- **WHEN** the app loads without the tour key
- **THEN** step 1/3 shows; two Next presses reach 3/3; Done hides it and sets the key

### Requirement: Replay tour

The shortcuts panel SHALL include a Replay tour button that closes the panel and restarts
the tour at step 1.

#### Scenario: Replay from help

- **WHEN** the user opens `?` and clicks Replay tour
- **THEN** the tour opens at 1/3
