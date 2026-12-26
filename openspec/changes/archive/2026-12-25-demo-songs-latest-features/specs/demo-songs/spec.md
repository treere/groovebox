# Spec Delta

## ADDED Requirements

### Requirement: Demo songs showcase sound customization

Each built-in demo song SHALL use a drum kit or non-neutral drum sound shaping, at least
one synth line with a non-lowpass filter type, and varied per-line delay sends; bundled
example JSON files SHALL be regenerated to match.

#### Scenario: Trap Night uses 808 kit and dry sub bass

- **WHEN** Trap Night is built
- **THEN** Kick differs from neutral drum sound, the bell line uses a bandpass filter
  with delay send, and the sub bass line has delay send 0
