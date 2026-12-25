# Proposal

## Why

A drum machine that opens in the browser with nothing to install: a 16-step grid that
plays synthesized drum voices in real time, so a beat can be sketched on desktop or phone
in seconds.

## What Changes

- New single-page web app built with Vite + TypeScript (strict), plain DOM and CSS.
- Six synthesized voices (kick, snare, clap, closed hat, open hat, tom), generated with the
  Web Audio API; no audio files.
- 16-step grid, one row per voice; clicking a cell toggles that step; the playing column
  is highlighted.
- Transport: play/stop, tempo control (BPM), swing control.
- Preset patterns (at least one starter groove) loadable with one click.
- Audio unlocks on the first user gesture, as mobile browsers require.
- Scaffold commit with the project gate `npm run check` (typecheck + Biome + build).

Defaults chosen because the clarifying questions came back unanswered: English for specs
and UI (same as the latest browser project), and the essential scope described above.

## Capabilities

### New Capabilities

- `drum-sequencer`: step grid state, voice synthesis, transport timing with tempo and
  swing, presets, and audio unlock behaviour.

### Modified Capabilities

None.

## Impact

New repository only; no existing code or dependency. Runtime uses browser Web Audio API
and DOM APIs; dev dependencies are Vite, TypeScript and Biome. Out of scope: multiple
saved patterns and song chaining, per-step accents, mute/solo, parameter editing per
voice, hi-hat rolls, randomizer, WAV export, MIDI, backend or accounts, persisting
patterns across reloads.
