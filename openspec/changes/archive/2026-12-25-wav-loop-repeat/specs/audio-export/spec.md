# Spec Delta

## ADDED Requirements

### Requirement: Repeated loop export

The export controls SHALL offer a loop repetition selector with 1, 2 and 4 repeats
(default 1). Export SHALL render that many consecutive loops of the current pattern before
the 1.5 second tail, so the file duration is `0.05 + repeats * steps * stepDuration + 1.5`
seconds.

#### Scenario: Export four repeats

- **WHEN** the user selects 4 repeats and exports a 16-step loop at 120 BPM
- **THEN** the downloaded WAV lasts about 9.55 seconds and contains four consecutive loops

#### Scenario: Default is one loop

- **WHEN** the page loads
- **THEN** the repetitions selector shows 1x and exports keep the single-loop duration
