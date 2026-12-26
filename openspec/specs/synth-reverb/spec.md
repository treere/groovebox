# synth-reverb Specification

## Purpose

Give synth lines space with a shared convolution reverb while keeping drums dry and
consistent across live playback and export.

## Requirements

### Requirement: Synth convolution reverb

The synth bus SHALL include a convolution reverb with mix 0–100% (default 0) and size
0.3–4 s (default 1.8 s) using a generated decaying-noise impulse. Drums SHALL remain dry
and preview, playback, WAV and stems SHALL use the same reverb settings.

#### Scenario: Reverb off by default

- **WHEN** reverb mix is 0%
- **THEN** synth output is dry and drums are unaffected

#### Scenario: Reverb settings persist

- **WHEN** reverb mix is 25% and size 2.5 s, then the page reloads
- **THEN** the FX controls show 25% and 2.5 s and the audio graph uses them
