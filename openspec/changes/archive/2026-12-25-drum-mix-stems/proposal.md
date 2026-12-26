# Proposal

## Why

Drums cannot be balanced or isolated, and exporting a mix requires manual soloing. Per-voice
drum mix and stems export make Groovebox usable for real production handoff.

## What Changes

- Add per-voice drum mix (muted, solo, volume 0–100%) to the pattern model, storage v9,
  share links, live playback, preview and WAV/stems render.
- Add a Mix menu in the Drums section with M/S buttons and volume sliders per voice.
- Add Export stems in the Session menu: a ZIP with one WAV per drum voice and synth line
  (chain included, echo on synth stems).

## Capabilities

### New Capabilities

- `drum-mix`: per-voice mute/solo/volume.
- `stems-export`: ZIP of per-track WAV stems.

### Modified Capabilities

None.

## Impact

`src/pattern.ts`, `src/storage.ts`, `src/share.ts`, `src/render.ts`, `src/zip.ts`,
`src/main.ts`, `src/style.css`, `src/demo-songs.ts`, `examples/`, README, CHANGELOG.
Out of scope: pan, sends, automation.
