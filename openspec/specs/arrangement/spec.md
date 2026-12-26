# arrangement Specification

## Purpose

Let the drum machine hold two patterns and chain them so a session can be more than a
single loop.

## Requirements

### Requirement: Pattern slots A and B

The session SHALL hold two independent patterns (A and B) with the same global step
count, BPM, swing and volume. The toolbar SHALL show slot buttons A and B; clicking the
other slot SHALL swap the active pattern, make it the target of all edits, and be one
undoable action. Changing step count SHALL resize both slots.

#### Scenario: Program B separately

- **WHEN** the user switches to slot B, adds drums, and switches back to A
- **THEN** each slot keeps its own drums, synth lines, levels and velocities

#### Scenario: Undo slot switch

- **WHEN** the user switches from A to B and clicks Undo
- **THEN** slot A is active again with its previous content

### Requirement: Song chain playback

The toolbar SHALL provide a Chain input accepting up to 8 letters A/B (spaces ignored,
empty means loop the active slot). While playing with a non-empty chain, playback SHALL
play each slot in sequence, advancing at each loop boundary and showing the active slot.

#### Scenario: Chain A B alternates

- **WHEN** the chain is `AB` and playback starts
- **THEN** the first loop plays slot A and the next loop plays slot B, repeating

#### Scenario: Empty chain loops active slot

- **WHEN** the chain input is empty
- **THEN** playback loops the active slot as before

#### Scenario: Export follows the chain

- **WHEN** the export WAV runs with chain `AB` and 1 repetition
- **THEN** the rendered audio contains one loop of each slot in order

### Requirement: Arrangement persistence

The saved session, shared link and imported JSON SHALL include both slots, the active
slot and the chain; older sessions SHALL load with an empty slot B, active slot A and an
empty chain.

#### Scenario: Reload keeps both slots and chain

- **WHEN** slot B is edited and the chain is `ABA`, then the page reloads
- **THEN** both slots, active slot and chain are restored

#### Scenario: Version 7 session still loads

- **WHEN** a version 7 session without slot fields is loaded
- **THEN** slot A is restored and slot B is an empty pattern
