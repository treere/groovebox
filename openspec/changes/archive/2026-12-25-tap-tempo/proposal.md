# Proposal

## Why

Setting an exact BPM with a slider is fiddly on a phone and unintuitive when matching a
rhythm by ear. A tap tempo button lets the user tap the pulse and get the tempo.

## What Changes

- A small `Tap` control in the Tempo control group.
- Taps closer than 2 seconds apart are averaged (last up to 5 taps); the resulting BPM is
  rounded, clamped to 40–240, shown in the slider/readout, applied to the scheduler and
  persisted.
- A pause longer than 2 seconds restarts the measurement, so a single tap never changes
  the tempo.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `drum-sequencer`: adds tap tempo to the tempo control.

## Impact

`src/main.ts` (Tap button, tap timestamp buffer, BPM update path), `src/style.css`
(button style). Out of scope: keyboard tap shortcut, audio-synced tap detection,
metronome.
