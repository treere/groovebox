# extract-grid-layout Specification

## Purpose

Move grid layout calculations and step/label formatting out of main.ts into a pure module while keeping rendered grids unchanged.

## Requirements

### Requirement: Grid layout helpers

`applyGridLayout` SHALL set compact 8-column drum layout or wide layout with min width
84+steps*39; `stepLabel` and `noteLengthText` SHALL format labels; headers SHALL match.

#### Scenario: Compact and wide layout

- **WHEN** compact drum and wide synth layouts are applied
- **THEN** classes, columns and min-width match previous behaviour
