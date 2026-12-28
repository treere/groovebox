# drum-style-kits Specification

## Purpose

Offer style-oriented drum sound presets (House, Techno, Rock, Trap, Dub) in the existing kit selector so users can switch timbre quickly.

## Requirements

### Requirement: Style kits

DRUM_KITS SHALL include house, techno, rock, trap and dub kits in addition to 808/909/lofi;
applyDrumKit SHALL set all eight voices and parameters SHALL stay within valid ranges.

#### Scenario: Apply Rock kit

- **WHEN** Rock kit is applied to a pattern
- **THEN** every voice has the kit's tune/decay/tone and values are within bounds
