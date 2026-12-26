# stems-export Specification

## Purpose

Export individual drum and synth tracks as WAV stems for mixing and production in a DAW.

## Requirements

### Requirement: Stems ZIP export

The Session menu SHALL offer Export stems, downloading `groovebox-stems.zip` containing
one WAV per drum voice (`kick.wav` … `cowbell.wav`) and per synth line (`synth-1.wav` …),
rendered with the current chain, tempo, swing, volume, mix and synth echo settings.

#### Scenario: Export stems downloads a zip

- **WHEN** the user clicks Export stems in the Session menu
- **THEN** a file named `groovebox-stems.zip` downloads with a WAV entry per drum voice
  and synth line
