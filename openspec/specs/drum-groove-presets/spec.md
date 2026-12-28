# drum-groove-presets Specification

## Purpose

Offer ready-made style grooves matching the new style kits in the existing Preset dropdown.

## Requirements

### Requirement: Style grooves

PRESETS SHALL include deep-house, rock, breakbeat, dub, afrobeat and reggaeton in addition
to four-on-the-floor, boom-bap, trap and techno; every drum row SHALL be 16 chars and
presetDrums SHALL expand to the current step count.

#### Scenario: Apply Reggaeton groove

- **WHEN** Reggaeton preset is selected at 16/32 steps
- **THEN** kick/snare/clap follow the dembow 3+3+2 rows and existing groove UI applies it undoably
