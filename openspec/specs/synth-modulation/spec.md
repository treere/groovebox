# synth-modulation Specification

## Purpose

Add per-line pitch modulation and filter movement so synth voices can be shaped beyond
static cutoff and decay.

## Requirements

### Requirement: Per-line vibrato

Each synth line SHALL have vibrato depth (0–100%, default 0) and rate (0.5–12 Hz, default
5.5 Hz). When depth is above zero, notes SHALL modulate oscillator detune with a sine LFO
at the configured rate, scaled by depth, in preview, playback and export.

#### Scenario: Vibrato adds an LFO

- **WHEN** vibrato depth is raised and a note is triggered
- **THEN** an LFO oscillator at the configured rate modulates the note detune

### Requirement: Per-line filter envelope

Each synth line SHALL have a filter envelope amount (0–100%, default 0). When above zero,
the lowpass cutoff SHALL start at `cutoff * (1 + amount * 4)` (capped at 8000 Hz) and
exponentially fall to the line cutoff over 70% of the decay time.

#### Scenario: Filter envelope sweeps cutoff

- **WHEN** filter envelope is raised and a note is triggered
- **THEN** the filter frequency starts above the line cutoff and ramps down to it

### Requirement: Modulation persistence

Vibrato depth, rate and filter envelope SHALL persist in sessions, share links and
exports; older sessions SHALL default to depth 0, rate 5.5 Hz and envelope 0.

#### Scenario: Reload keeps modulation

- **WHEN** vibrato depth 40%, rate 7.5 Hz and filter envelope 30% are set and the page
  reloads
- **THEN** the Mod controls show the same values
