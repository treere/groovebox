# Proposal

## Why

The master bus only had a limiter; users need tone shaping and a kick-triggered duck for
pumping grooves.

## What Changes

- Add 3-band master EQ (low shelf 140 Hz, peaking 1 kHz, high shelf 6.5 kHz, ±12 dB) via
  `createMasterEq`, wired before the limiter in live audio and WAV/stems render.
- Add Sidechain amount (0–100%) ducking the master bus briefly on kick steps in live
  playback; persist master FX in localStorage `groovebox/master-fx`.
- FX panel controls: Sidechain, EQ low/mid/high; e2e persistence test.

## Capabilities

### New Capabilities

- `master-eq-sidechain`: 3-band master EQ and kick sidechain.

### Modified Capabilities

None.

## Impact

`src/synth-bus.ts`, `src/render.ts`, `src/main.ts`, tests, CHANGELOG. Out of scope: sidechain
in offline render, LFO tempo sync, rec loop, user presets.
