# grid-pointer-delegation Specification

## Purpose

Remove all per-cell grid listeners by delegating pointerdown/pointerover drag painting to the grid containers.

## Requirements

### Requirement: Delegated pointer gestures

Drum/synth pointerdown (toggle, touch long-press, drag start) and pointerover drag paint
SHALL be handled on grid containers; cells SHALL carry no listeners.

#### Scenario: Click, drag and keyboard still work

- **WHEN** grid cells are clicked, dragged or keyboard-navigated
- **THEN** selection, velocity brush, undo and accessibility tests pass
