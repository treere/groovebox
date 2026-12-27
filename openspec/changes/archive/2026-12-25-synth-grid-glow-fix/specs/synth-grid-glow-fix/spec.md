# Spec Delta

## Purpose

Keep synth piano-roll active cells visually inside their own borders.

## ADDED Requirements

### Requirement: No synth active glow

Active, accent and active-playing synth steps SHALL have `box-shadow: none` and a light
active border.

#### Scenario: Activate a synth note

- **WHEN** a synth step is activated
- **THEN** its computed box-shadow is `none`
