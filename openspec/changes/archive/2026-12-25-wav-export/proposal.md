# Proposal

## Why

A loop lives only inside the browser tab. Exporting the current loop as a WAV file lets
the user take it into a DAW, share it or keep it, and makes the instrument feel complete
without adding a backend.

## What Changes

- An `Export WAV` chip next to the presets renders the current loop offline and downloads
  `drum-machine-loop.wav` (16-bit stereo 44.1 kHz PCM).
- Rendering uses the current step count, tempo, swing, active drum steps and all unmuted
  synth lines with their waveform, cutoff, octave and decay, plus the 1.5 s decay tail
  after one full loop.
- Export runs in an `OfflineAudioContext`, so live playback and editing are untouched.

## Capabilities

### New Capabilities

- `audio-export`: offline rendering and download of the current loop as a WAV file.

### Modified Capabilities

None.

## Impact

New `src/render.ts` (offline render + WAV encoder), `src/main.ts` (Export WAV chip and
download handler). No audio-graph or storage changes. Out of scope: choosing loop count,
recording live performance edits, MP3/OGG encoding, exporting individual lines.
