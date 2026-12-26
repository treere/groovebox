# arrangement-input-polish Specification

## Purpose

Make chain and slot editing direct, add computer-keyboard drum pads, protect the master
output and show offline state.

## Requirements

### Requirement: Chain chips and duplicate slot

The Chain control SHALL render one clickable chip per chain letter; clicking a chip SHALL
remove that position (undoable) and keep the input in sync. The Session menu SHALL offer
Duplicate slot, copying the active slot's pattern, step count and BPM into the next slot
(A→B→C→D→A) and switching to it as one undoable edit.

#### Scenario: Remove a chain step with a chip

- **WHEN** the chain is `AC` and the user clicks the `A` chip
- **THEN** the chain becomes `C`, the input shows `C` and one chip remains

### Requirement: Computer keyboard drum pads

Digit keys `1`–`8` SHALL trigger the eight drum voices in row order using the current
velocity brush; while Rec is armed and playback is running they SHALL record hits at the
current step.

#### Scenario: Key 1 triggers kick

- **WHEN** the user presses `1` outside an input
- **THEN** the kick preview plays with the velocity brush level

### Requirement: Master limiter and offline indicator

Live playback and offline export SHALL route the master gain through a dynamics
compressor limiter; the UI SHALL show an offline pill while `navigator.onLine` is false.

#### Scenario: Offline pill appears

- **WHEN** the browser goes offline
- **THEN** the offline pill becomes visible and hides again when online
