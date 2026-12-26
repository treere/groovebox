# drum-reverb-send Specification

## Purpose

Let each drum voice send its own amount to the shared convolution reverb.

## Requirements

### Requirement: Per-voice drum reverb send

Each drum voice SHALL have a reverb send (0–100%, default 0%) that routes its hits to the
shared reverb input scaled by the send amount and the global reverb mix, in live playback
and WAV/stems export. The Mix menu SHALL show a reverb send slider per voice and persist
it in sessions/share links; older sessions default to 0%.

#### Scenario: Snare reverb send persists

- **WHEN** Kick reverb send is set to 40% and the page reloads
- **THEN** the Mix menu shows 40% and Kick hits feed the reverb bus

### Requirement: Shared reverb input

The synth bus SHALL expose a reverb input gain feeding the convolver; synth lines and
drum sends SHALL share the same convolver and wet gain.

#### Scenario: Reverb mix 0 keeps drums dry

- **WHEN** global reverb mix is 0% and a drum has send 100%
- **THEN** the wet gain is zero and drums remain dry
