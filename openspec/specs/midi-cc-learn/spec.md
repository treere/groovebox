# midi-cc-learn Specification

## Purpose

Let MIDI controllers adjust Groovebox parameters and let users map CC knobs without
editing code.

## Requirements

### Requirement: MIDI CC control

Incoming MIDI CC messages (status 0xB0) SHALL apply normalized value 0–1 to mapped
targets: master volume, active synth line cutoff and active synth line resonance. Default
map: CC 7 master volume, CC 71 synth resonance, CC 74 synth cutoff. Updates SHALL update
the UI controls and persist.

#### Scenario: CC 74 changes cutoff

- **WHEN** CC 74 arrives with value 64
- **THEN** active synth cutoff moves to the middle of its range and the cutoff control updates

### Requirement: MIDI CC learn

The transport SHALL provide a Learn button; when armed, touching a control with a MIDI
target (Volume, Cutoff, Resonance) selects it, and the next incoming CC is mapped to that
target and disarms learn mode.

#### Scenario: Learn cutoff

- **WHEN** the user clicks Learn, touches Cutoff, and sends CC 20
- **THEN** CC 20 controls synth cutoff and learn mode turns off
