# Spec Delta

## ADDED Requirements

### Requirement: Drag paint steps

With a mouse or pen, pressing on a grid cell SHALL set it to the opposite of its current
state, and dragging across further cells while pressed SHALL set each entered cell to that
same state, in both drum and synth grids. Preview SHALL sound for cells turned on. The
whole gesture SHALL be one undo entry. Touch taps SHALL keep toggling a single cell and
touch dragging SHALL scroll the grid without painting.

#### Scenario: Paint a run of steps on

- **WHEN** the user presses an inactive cell with the mouse and drags across two more
  inactive cells
- **THEN** all entered cells become active, previews play for each and the grid matches

#### Scenario: Paint steps off

- **WHEN** the user presses an active cell with the mouse and drags across other cells
- **THEN** every entered cell becomes inactive

#### Scenario: One undo restores the whole stroke

- **WHEN** the user undoes after a paint drag across several cells
- **THEN** all cells of the stroke return to their states before the drag with a single
  Undo press

#### Scenario: Touch does not paint during scroll

- **WHEN** the user touches a cell and moves the finger horizontally to scroll on a touch
  screen
- **THEN** no cell is toggled by the scroll; a single tap still toggles that cell
