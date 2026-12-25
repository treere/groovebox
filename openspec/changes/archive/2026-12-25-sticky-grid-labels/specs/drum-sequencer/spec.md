# Spec Delta

## ADDED Requirements

### Requirement: Row labels stay visible while scrolling

In both the drum grid and the synth grid, row labels SHALL remain visible at the left
edge of the grid scroll container while the step columns scroll horizontally.

#### Scenario: Scroll to later steps

- **WHEN** the grid overflows horizontally and the user scrolls to later steps
- **THEN** the row labels stay in view at the left edge with their text readable

#### Scenario: Labels cover scrolled cells

- **WHEN** steps scroll underneath the label column
- **THEN** cells do not show through the label text
