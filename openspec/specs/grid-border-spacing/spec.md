# grid-border-spacing Specification

## Purpose

Keep compact grid cell borders visually separated.

## Requirements

### Requirement: Compact grid gap

At ≤700 px the compact drum grid SHALL use a 4 px gap between cells with 44 px cell
height and zero horizontal page overflow.

#### Scenario: Mobile compact spacing

- **WHEN** the studio loads at 390×844
- **THEN** compact cells have 4 px gaps, 44 px height and no overflow
