# audio-export Specification

## Purpose

Turns the current loop into a downloadable WAV file rendered offline from the same
synthesis recipes used for live playback.

## Requirements

### Requirement: Export current loop as WAV

The interface SHALL provide an Export WAV control that renders one full loop — the
configured number of steps at the current tempo and swing, all active drum voices and all
unmuted synth lines with their waveform, cutoff, octave and decay — plus a 1.5 second tail,
and downloads it as `drum-machine-loop.wav`, 16-bit stereo PCM at 44.1 kHz.

#### Scenario: Download a valid WAV

- **WHEN** the user presses Export WAV with an active pattern
- **THEN** a file named `drum-machine-loop.wav` is downloaded with a RIFF/WAVE header,
  44.1 kHz sample rate, two channels, 16-bit samples and audible non-zero audio data

#### Scenario: Export follows current transport and length

- **WHEN** the step count, tempo or swing changes and the user exports again
- **THEN** the rendered duration matches the configured steps and tempo plus the tail

#### Scenario: Muted lines are silent in the export

- **WHEN** a synth line is muted and the user exports
- **THEN** the file contains the drums and other lines but not the muted line's notes

#### Scenario: Export does not disturb playback

- **WHEN** the user presses Export WAV while playback is running
- **THEN** playback keeps running with the playhead advancing and the button returns to
  its normal label when rendering finishes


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

