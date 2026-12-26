# Proposal

## Why

Synth lines currently only shape waveform, cutoff, octave and decay. Attack, filter
resonance, per-line level and semitone transpose are the four controls that unlock plucks,
pads, acid basses, softer attacks and key shifts without adding new instruments.

## What Changes

- Each synth line gains `attack` (0.001–0.5 s, default 0.005), `resonance` (Q 0.1–12,
  default 0.7), `level` (0–100%, default 100%) and `transpose` (−12…+12 semitones, default
  0).
- Envelope becomes attack ramp to `0.25 * level` then exponential decay over the line's
  decay time; filter uses the line's resonance; pitch adds transpose to octave shift in
  labels, previews, playback and WAV export.
- Controls are added to the Synth header; storage version 6; older saves load defaults.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `melodic-synth`: extra per-line shaping controls and their playback/label effects.
- `session-persistence`: shaping fields persisted with defaults for older versions.

## Impact

`src/pattern.ts`, `src/voices.ts`, `src/storage.ts`, `src/share.ts`, `src/render.ts`,
`src/main.ts`, `src/style.css`. Out of scope: LFOs, filter envelopes, portamento.
