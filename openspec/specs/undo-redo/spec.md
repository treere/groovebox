# undo-redo Specification

## Purpose

Gives editing mistakes a way back: note-level changes are recorded and can be undone and
redone without touching tempo or sound parameters.

## Requirements

### Requirement: History of note edits

The app SHALL record an undo snapshot before each note-level edit: toggling a drum or
synth cell, loading a preset, changing the step count, adding or removing a synth line and
toggling a synth line's mute or solo state. Undo SHALL restore the previous snapshot
(steps, pattern and selected line) and make the pre-undo state available for redo; redo
SHALL reapply it. Each snapshot SHALL be persisted after the restore.

#### Scenario: Undo a cell toggle

- **WHEN** the user activates a cell and then undoes
- **THEN** the cell returns to its previous state in the grid and in saved storage

#### Scenario: Undo step count change

- **WHEN** the user changes steps from 16 to 8 and then undoes
- **THEN** the grid returns to 16 steps with the earlier notes intact

#### Scenario: Undo preset load

- **WHEN** the user loads a preset and then undoes
- **THEN** the previous drum pattern is restored

#### Scenario: Undo line add and remove

- **WHEN** the user adds a synth line and undoes, or removes a line and undoes
- **THEN** the synth line list and selected line return to the previous state

#### Scenario: Undo solo toggle

- **WHEN** the user toggles Solo on a line and then undoes
- **THEN** the line's solo state returns to what it was before and storage agrees


### Requirement: Undo and redo controls

The interface SHALL provide Undo and Redo buttons that are disabled when their history is
empty. Pressing Undo SHALL revert the last recorded edit and enable Redo; pressing Redo
SHALL reapply the undone edit and enable Undo if further snapshots exist.

#### Scenario: Buttons enable and disable

- **WHEN** the page loads with no edits
- **THEN** Undo and Redo are disabled; after an edit Undo is enabled, after Undo Redo is
  enabled, and after a new edit redo history is cleared

#### Scenario: Undo then redo round trip

- **WHEN** the user undoes an edit and then presses Redo
- **THEN** the pattern matches the state before the undo and the grid and storage agree

#### Scenario: History limit

- **WHEN** more than 50 edits are recorded
- **THEN** the oldest snapshots are dropped and the latest ones remain undoable

