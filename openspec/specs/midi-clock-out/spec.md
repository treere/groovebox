# midi-clock-out Specification

## Purpose

Keep external MIDI gear in tempo with Groovebox during playback.

## Requirements

### Requirement: MIDI clock output

When MIDI input is enabled and playback starts, Groovebox SHALL send MIDI Start (0xFA),
then MIDI Clock (0xF8) pulses at 24 PPQN using the current BPM, and MIDI Stop (0xFC) when
playback stops or MIDI is disabled. Messages SHALL go to all available Web MIDI outputs.

#### Scenario: Clock pulses at 120 BPM

- **WHEN** MIDI is enabled, playback starts at 120 BPM
- **THEN** Start is sent once, Clock pulses arrive about every 20.8 ms, and Stop is sent
  when playback stops

### Requirement: Coverage thresholds in CI

Unit coverage SHALL be enforced with a threshold on core modules and run in CI and release
workflows; the release workflow SHALL create a GitHub release for tags `v*` with the built
`dist` archive attached.

#### Scenario: Coverage below threshold fails

- **WHEN** coverage on core modules drops below the configured thresholds
- **THEN** `npm run test:coverage` exits non-zero and CI fails
