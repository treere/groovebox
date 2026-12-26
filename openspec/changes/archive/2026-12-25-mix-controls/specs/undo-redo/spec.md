# Spec Delta

## MODIFIED Requirements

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
