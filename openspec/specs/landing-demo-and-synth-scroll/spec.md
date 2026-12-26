# landing-demo-and-synth-scroll Specification

## Purpose

Give visitors an instant audio taste and make mobile synth scrollability obvious.

## Requirements

### Requirement: Landing demo button

The landing hero SHALL include a Play demo button that starts a synthesized 124 BPM loop
(kick, snare, hats, bass) via Web Audio, toggles aria-pressed/text to Stop demo, stops and
closes the context on second click, and disables with "Audio unavailable" if Web Audio is
missing.

#### Scenario: Toggle demo

- **WHEN** the user clicks Play demo then Stop demo
- **THEN** aria-pressed goes false→true→false and no page errors occur

### Requirement: Synth scroll affordance

On ≤700 px the synth piano-roll scroll container SHALL have a right-edge fade mask and
remain scrollable horizontally.

#### Scenario: Mobile synth grid

- **WHEN** the studio loads at 390×844
- **THEN** `.synth-scroll` is visible and carries the fade class
