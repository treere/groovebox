# Proposal

## Why

The app is feature-rich but lacks versioned tests in CI, offline installability, MIDI
export, keyboard/touch accessibility polish, and documentation assets (screenshots,
license, changelog). Demo songs also predate velocity and echo.

## What Changes

- Add Vitest unit tests and Playwright e2e tests in `tests/`, wired into `npm test` and the
  Pages workflow.
- Add a web app manifest, icons and a service worker that precaches the app shell and
  hashed assets for offline use; register it in production builds.
- Add MIDI export (`groovebox-loop.mid`) for the active pattern or chain.
- Add keyboard grid navigation (arrows/Home/End), visible focus styles, higher ghost
  contrast and touch long-press drag painting.
- Update demo songs/examples with accents, ghosts and echo; add README screenshots,
  LICENSE and CHANGELOG.

## Capabilities

### New Capabilities

- `quality-gates`: versioned unit/e2e tests and CI execution.
- `offline-app`: installable PWA with offline cache.
- `midi-export`: Standard MIDI File export.
- `accessibility`: keyboard grid navigation, focus visibility, touch painting.

### Modified Capabilities

- `demo-songs`: showcase velocity and echo settings.

## Impact

`tests/`, `playwright.config.ts`, `public/manifest.webmanifest`, `public/sw.js`,
`public/icons/`, `src/midi.ts`, `src/main.ts`, `src/style.css`, `src/demo-songs.ts`,
`examples/`, `.github/workflows/deploy.yml`, `package.json`, `README.md`, `LICENSE`,
`CHANGELOG.md`, `docs/screenshots/`. Out of scope: stems export, MIDI input, reverb/LFO.
