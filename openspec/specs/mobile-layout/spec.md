# mobile-layout Specification

## Purpose

Make Groovebox comfortably usable on a 390×844 phone without horizontal page overflow.

## Requirements

### Requirement: Sticky compact transport on mobile

At viewport widths ≤700 px the top row SHALL stay pinned to the top while scrolling, fit
in a single horizontally scrollable row at most 70 px tall, and leave Play at 44 px touch
height.

#### Scenario: Scroll to the grid and keep transport

- **WHEN** the user scrolls 700 px on a 390×844 viewport
- **THEN** the top row is still at the top of the viewport, its height is ≤70 px and the
  page has no horizontal overflow

### Requirement: Touch-friendly controls and scroll hints

On mobile, step cells SHALL be at least 40×40 px, secondary buttons/selects at least 38 px
tall, and each horizontally scrollable grid SHALL show a visible swipe hint; labels and
step numbers SHALL use brighter contrast.

#### Scenario: Grid affordance

- **WHEN** the page loads at 390 px
- **THEN** the first step cell is ≥40 px wide and the swipe hint is visible
