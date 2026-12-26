# Spec Delta

## ADDED Requirements

### Requirement: Numeric tempo input

The tempo control SHALL include a numeric input from 40 to 240 BPM synced with the tempo
slider, readout, Tap tempo and saved session. Valid typed values SHALL update the tempo
immediately; out-of-range values SHALL clamp on commit; empty input SHALL keep the last
tempo.

#### Scenario: Type a valid tempo

- **WHEN** the user enters 87 in the numeric field
- **THEN** the slider, readout and saved tempo become 87 BPM

#### Scenario: Clamp out-of-range input

- **WHEN** the user enters 999 and commits
- **THEN** the field, slider and readout show 240 BPM

#### Scenario: Other controls update the field

- **WHEN** the user moves the slider or taps a tempo
- **THEN** the numeric field shows the new BPM value
