# midi-export Specification

## Purpose

Export the current pattern or chain as a Standard MIDI File for use in a DAW.

## Requirements

### Requirement: MIDI export

The Session menu SHALL offer Export MIDI, downloading `groovebox-loop.mid` as a format 0
Standard MIDI File at 480 ticks per quarter with tempo and time signature, drums on
channel 10 (GM notes) and synth lines on channels 1–15, respecting chain order, octave,
transpose, mute/solo and velocity levels (normal 100, accent 127, ghost 45).

#### Scenario: Export downloads a MIDI file

- **WHEN** the user clicks Export MIDI in the Session menu
- **THEN** a file named `groovebox-loop.mid` downloads starting with the `MThd` header
