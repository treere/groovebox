# Spec Delta

## ADDED Requirements

### Requirement: Tap tempo

The tempo control SHALL include a Tap button. Taps spaced at most 2 seconds apart SHALL
be averaged over the last up to 5 taps, and the resulting tempo (60000 / average interval
in ms), rounded and clamped to 40–240 BPM, SHALL update the tempo control, the scheduler
and the persisted session. A gap longer than 2 seconds SHALL restart the measurement;
a single tap SHALL NOT change the tempo.

#### Scenario: Tap at a steady pulse

- **WHEN** the user taps twice 500 ms apart
- **THEN** the tempo becomes 120 BPM in the slider, the readout and saved storage

#### Scenario: Average over several taps

- **WHEN** the user taps at steady 400 ms intervals
- **THEN** after the third tap the tempo settles at 150 BPM

#### Scenario: Clamp extreme taps

- **WHEN** the user taps faster than the maximum tempo allows
- **THEN** the tempo is clamped to 240 BPM and a very slow pulse clamps to 40 BPM

#### Scenario: Pause restarts measurement

- **WHEN** more than 2 seconds pass after the last tap
- **THEN** the next tap starts a new measurement and does not use the old interval
