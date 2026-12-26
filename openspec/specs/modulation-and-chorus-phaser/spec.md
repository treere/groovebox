# modulation-and-chorus-phaser Specification

## Purpose

Add movement to synth lines and chorus/phaser color to the synth bus.

## Requirements

### Requirement: Per-line LFO

Each synth line SHALL have an LFO target (Off, Cutoff, Level, default Off), rate
(0.1–10 Hz, default 1 Hz) and depth (0–100%, default 0%). When active, a sine LFO SHALL
modulate the lowpass cutoff (depth × cutoff × 0.8 Hz) or note gain (depth × peak × 0.5)
in preview, playback and export.

#### Scenario: Cutoff LFO persists

- **WHEN** LFO target Cutoff, rate 2.5 Hz, depth 60% are set and the page reloads
- **THEN** the Mod controls show the same values and notes modulate cutoff

### Requirement: Chorus and phaser

The synth bus SHALL include a chorus (modulated delay, mix/rate/depth) and a 4-stage
allpass phaser (mix/rate/depth), both defaulting to mix 0% (bypassed), applied in live
playback and WAV/stems export and persisted in storage v19/share links.

#### Scenario: Chorus mix persists

- **WHEN** Chorus mix 30% and Phaser mix 25% are set and the page reloads
- **THEN** the FX controls show the same values and the synth bus uses them
