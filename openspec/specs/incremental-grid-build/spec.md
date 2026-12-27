# incremental-grid-build Specification

## Purpose

Avoid recreating the full sequencer DOM when only pattern data or active slot changes, while preserving behaviour on structural changes.

## Requirements

### Requirement: Incremental grid sync

When steps count, compact mode, line count and active line octave/transpose are unchanged,
`buildGrids` SHALL skip DOM recreation and update cells via `syncAll`; structural changes
SHALL rebuild the grids.

#### Scenario: Slot switch keeps grid nodes

- **WHEN** switching slots with same steps/lines/octave/transpose
- **THEN** existing cells update in place and step buttons behave identically
