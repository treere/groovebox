# synth-length-brush Specification

## Purpose

Let users choose a note length brush before writing synth notes so mixed short/sustained notes can be entered directly from the grid.

## Requirements

### Requirement: Synth length brush

The Synth section SHALL show a Length selector (½, 1, 2, 4 steps) whose value is stored
and applied to newly activated synth notes; changing it SHALL NOT modify other notes; the
existing Note length control SHALL still edit the selected note.

#### Scenario: Write long then short notes

- **WHEN** brush is 4 and a cell is clicked, then brush becomes 0.5 and another cell is
  clicked
- **THEN** first cell has data-note-length 4 (sustained), second 0.5 (short), both persist
  after reload with brush=0.5
