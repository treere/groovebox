# Proposal

## Why

Sample trim used numeric sliders without visual feedback of waveform or kept region.

## What Changes

- Add a canvas waveform preview in the Samples panel: draws channel-0 peaks, highlights
  start..end region, shows "No sample loaded" when empty; redraw on sync/trim/upload.

## Capabilities

### New Capabilities

- `sample-waveform-preview`: visual waveform and trim window.

### Modified Capabilities

None.

## Impact

`src/main.ts`, `src/style.css`, CHANGELOG. Out of scope: drag handles on waveform and
IndexedDB quota UI.
