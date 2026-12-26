# Spec Delta

## ADDED Requirements

### Requirement: Synth shaping fields persist

The saved session SHALL store each synth line's attack, resonance, level and transpose
values alongside the existing settings; older versions SHALL load them with defaults
(attack 0.005 s, resonance 0.7, level 100%, transpose 0).

#### Scenario: Shaping values survive reload

- **WHEN** a synth line uses non-default attack, resonance, level and transpose and the
  page reloads
- **THEN** the controls and sound show the same values and storage contains them

#### Scenario: Version 5 save still loads

- **WHEN** local storage holds a version 5 session without shaping fields
- **THEN** the session loads with attack 0.005 s, resonance 0.7, level 100% and transpose 0
