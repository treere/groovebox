# mobile-grid-glow-fix Specification

## Purpose

Keep compact mobile grid cells visually separate when active.

## Requirements

### Requirement: No active glow in compact grid

Active, accent and active-playing cells in `.grid.compact` SHALL have `box-shadow: none`
and a light active border; the inset playhead ring on non-active cells may remain.

#### Scenario: Active kick on mobile

- **WHEN** a kick step is activated at 390×844
- **THEN** its computed box-shadow is `none` and neighbours are not tinted

### Requirement: Narrow-phone synth layout

At ≤420 px the synth parameter grid SHALL use 2 columns and the shell SHALL keep 24 px
bottom padding.

#### Scenario: 390 px viewport

- **WHEN** the studio loads at 390×844
- **THEN** synth panels use 2 columns and the page has bottom padding
