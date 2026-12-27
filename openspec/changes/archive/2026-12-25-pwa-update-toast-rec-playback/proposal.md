# Proposal

## Why

A new service worker reloaded the app mid-session, and audio recordings only downloaded
without a way to listen back in-app.

## What Changes

- pwa: on controllerchange show a fixed `.update-toast` with Reload button instead of
  immediate reload.
- main: keep recording blob URL, expose a hidden-until-recorded looping `<audio>` and
  Play/Pause recording button in Session panel.

## Capabilities

### New Capabilities

- `pwa-update-toast-rec-playback`: update toast and recording loop playback.

### Modified Capabilities

None.

## Impact

`src/pwa.ts`, `src/main.ts`, `src/style.css`, CHANGELOG. Out of scope: IndexedDB recording
storage, waveform/trim sample UI.
