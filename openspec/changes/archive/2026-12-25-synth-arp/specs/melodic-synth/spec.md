# Spec Delta

## ADDED Requirements

### Requirement: Synth arpeggiator

Each synth line SHALL have an arpeggiator mode selector with `off`, `up` and `down`
(default `off`). With `up` or `down`, when a step has several active notes they SHALL play
sequentially, evenly spaced within that step, in ascending or descending pitch order;
single-note steps and previews SHALL be unchanged. The mode SHALL be independent per line
and used by playback and WAV export.

#### Scenario: Up arpeggio on a chord step

- **WHEN** a step has two notes and the line's arp is `up`
- **THEN** the lower note starts first and the higher note starts half a step later

#### Scenario: Down arpeggio on a chord step

- **WHEN** the same step plays with arp `down`
- **THEN** the higher note starts first and the lower note starts half a step later

#### Scenario: Single notes are unaffected

- **WHEN** a step has one active note and arp is `up`
- **THEN** the note sounds once at the step time with no extra delay

#### Scenario: Arp is per line

- **WHEN** one line uses `up` and another uses `off`
- **THEN** each line's chord steps follow its own mode
