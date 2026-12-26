# Spec Delta

## REMOVED Requirements

### Requirement: Six synthesized drum voices

**Reason**: The instrument now provides eight drum voices including rim and cowbell.

**Migration**: Use "Eight synthesized drum voices", which keeps the same behaviour and
adds the two new rows.

## ADDED Requirements

### Requirement: Eight synthesized drum voices

The system SHALL provide eight drum voices — kick, snare, clap, closed hat, open hat, tom,
rim and cowbell — generated live with the Web Audio API and no sample files; older saved
sessions without the new rows SHALL load with rim and cowbell silent.

#### Scenario: Grid shows all voices

- **WHEN** the app finishes loading
- **THEN** the step grid shows one labeled row for each of the eight voices including Rim
  and Cowbell

#### Scenario: New voices preview and play

- **WHEN** the user activates a rim or cowbell step or clicks its row label
- **THEN** the corresponding synthesized sound is heard and saved with the pattern

#### Scenario: Older saves migrate silently

- **WHEN** a version 4 session without rim and cowbell rows is loaded
- **THEN** the session opens with all eight rows present and the two new rows inactive

#### Scenario: Preset library includes new grooves

- **WHEN** the app loads
- **THEN** the preset list includes Trap and Techno in addition to the existing presets
