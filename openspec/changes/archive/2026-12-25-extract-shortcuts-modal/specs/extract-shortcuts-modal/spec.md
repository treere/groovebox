# Spec Delta

## Purpose

Move keyboard shortcuts help overlay into a module while preserving toggle, close, backdrop close and replay tour.

## ADDED Requirements

### Requirement: Shortcuts modal controller

`createShortcutsModal` SHALL render list/close/replay, close on button/backdrop, toggle on
demand; replay SHALL close and call callback.

#### Scenario: Shortcuts overlay opens and replays tour

- **WHEN** shortcuts button is clicked, then Replay tour
- **THEN** overlay toggles and tour starts; existing overlay e2e and axe pass
