# multi-slot-arrangement Specification

## Purpose

Support four independent pattern slots with their own step count and tempo, chainable in
any order for longer arrangements.

## Requirements

### Requirement: Four pattern slots with per-slot steps and BPM

The session SHALL hold four pattern slots A/B/C/D, each with its own pattern, step count
(8/16/32) and BPM (40–240). Switching slots SHALL save the current slot's steps/BPM,
restore the target slot's steps/BPM and pattern, update the grid/tempo controls and be
undoable.

#### Scenario: Slot C keeps its own tempo and length

- **WHEN** slot C is set to 8 steps and 180 BPM, then the user switches back to slot A
- **THEN** slot A shows its previous steps/BPM and switching to C restores 8 steps/180 BPM

### Requirement: Chain A–D playback and export

The chain input SHALL accept letters A–D (max 8). Playback SHALL advance through chain
slots at loop boundaries using each slot's step count and BPM; WAV, MIDI and stems export
SHALL follow the same per-slot settings.

#### Scenario: Chain AC uses both slot tempos

- **WHEN** the chain is `AC` and playback or export runs
- **THEN** slot A plays with its steps/BPM followed by slot C with its own steps/BPM

### Requirement: Multi-slot persistence

Storage v11, share links and JSON SHALL include all four slots with their steps/BPM;
older sessions SHALL load slots A/B from the previous fields and empty C/D with global
steps/BPM.

#### Scenario: Reload keeps four slots

- **WHEN** slot C is edited with its own steps/BPM and the page reloads
- **THEN** all slots, active slot, chain and per-slot steps/BPM are restored
