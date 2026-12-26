# collapsible-panels-and-mobile-grid Specification

## Purpose

Reduce vertical clutter in the synth section and make all drum steps reachable on a phone
without horizontal scrolling.

## Requirements

### Requirement: Collapsible synth panels

Each synth parameter panel (Tone, Shape, Mod, FX) SHALL have a title button with
`aria-expanded`; clicking it SHALL hide/show the panel grid and flip the arrow indicator.

#### Scenario: Collapse Tone

- **WHEN** the user clicks the Tone title
- **THEN** `aria-expanded` becomes false and the Tone grid is hidden; clicking again
  restores it

### Requirement: Compact 8-column drum grid

At viewport widths ≤700 px the drum grid SHALL default to an 8-column compact layout where
each voice label spans a full row and its steps wrap into rows of 8 (16 steps = 8×2), with
no horizontal page overflow and cells at least 36 px. The 8×2 button SHALL toggle the mode
and persist the choice; the swipe hint SHALL be hidden while compact.

#### Scenario: Mobile defaults to 8×2

- **WHEN** the page loads at 390×844
- **THEN** the 8×2 button is pressed, the grid has no horizontal scroll and the swipe hint
  is hidden; toggling it off restores 40 px cells and the hint
