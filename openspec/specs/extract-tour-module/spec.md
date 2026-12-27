# extract-tour-module Specification

## Purpose

Move tour overlay construction, ring positioning and step navigation into a module while keeping the first-run walkthrough unchanged.

## Requirements

### Requirement: Tour controller

`createTour` SHALL build the overlay, support start/finish/isOpen, persist done flag,
position highlight ring and navigate steps.

#### Scenario: First-run tour walks steps

- **WHEN** app loads without tour-done flag
- **THEN** tour highlights grid, play and demo selector and marks done on finish
