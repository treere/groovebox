# ux-empty-state-motion Specification

## Purpose

Give new users a one-tap starting groove on an empty grid and improve playhead visibility while respecting reduced-motion preferences.

## Requirements

### Requirement: Empty-state quick start

When the current pattern has no active drums or synth notes, an empty-state banner SHALL
show; clicking Four-on-the-floor SHALL add kick on every 4th, closed hats on odd steps and
snare on 4/12 and hide the banner.

#### Scenario: Quick start

- **WHEN** empty pattern loads and quick start is clicked
- **THEN** active steps appear and banner hides

### Requirement: Reduced motion

The app SHALL disable long transitions/animations under `prefers-reduced-motion: reduce`.

#### Scenario: Reduced motion media query

- **WHEN** reduced motion is enabled
- **THEN** transition/animation durations are near zero
