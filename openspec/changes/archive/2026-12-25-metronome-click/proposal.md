# Proposal

## Why

A click track helps keep time while building a pattern by ear, especially with no drums
yet. A simple toggle covers the need without adding a mixer or persistence burden.

## What Changes

- Header transport row gains a `Click` toggle. While on, playback emits a short metronome
  beep on every beat (every 4 steps), with a higher accent on step 1 of the loop.
- The click runs through the shared scheduler on the audio clock, does not modify the
  pattern or history, is not persisted and is excluded from WAV export.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `drum-sequencer`: metronome click toggle.

## Impact

`src/voices.ts` (`triggerClick`), `src/main.ts` (toggle button, scheduler callback),
`src/style.css` (active toggle style). Out of scope: count-in, per-beat volume, exporting
the click.
