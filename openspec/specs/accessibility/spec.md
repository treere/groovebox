# accessibility Specification

## Purpose

Make the grid usable from keyboard and touch, with clear focus and readable velocity
states.

## Requirements

### Requirement: Keyboard grid navigation

Focused drum and synth cells SHALL respond to ArrowLeft/ArrowRight to move by step,
ArrowUp/ArrowDown to move by row/pitch, and Home/End to jump to the first/last step,
keeping focus inside the grid.

#### Scenario: Arrow keys move focus

- **WHEN** a drum cell has focus and the user presses ArrowRight then ArrowDown
- **THEN** focus moves to the next step and then to the next voice row

### Requirement: Focus visibility and touch painting

Interactive controls SHALL show a visible focus outline; ghost cells SHALL remain
readable; on touch devices a long press (350 ms) on a cell SHALL start drag painting
across cells while a short tap keeps toggling the cell.

#### Scenario: Touch long press paints

- **WHEN** the user holds a touch on a cell for 350 ms and drags over another cell
- **THEN** both cells are painted with the current velocity brush
