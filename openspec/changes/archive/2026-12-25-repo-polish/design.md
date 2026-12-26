# Design

## Context

Tests previously lived outside the repo; the app had no manifest/service worker; export
covered WAV/JSON only; grid cells were mouse-only for drag painting and had no arrow-key
navigation. See proposal.md.

## Decisions

- Tests: `vitest` unit tests under `tests/unit` (pattern, storage, share, demo songs);
  `@playwright/test` e2e under `tests/e2e` with `playwright.config.ts` building and
  serving `vite preview` on port 4173; `CHROMIUM_PATH` allows local system Chromium.
  `npm test` runs unit then e2e; workflow installs Chromium with `--with-deps`.
- PWA: `public/manifest.webmanifest`, PNG icons generated from the app motif,
  `public/sw.js` cache `groovebox-v2` precaches shell + parses built `index.html` for
  hashed assets, uses `ignoreVary`/`ignoreSearch` cache matching and navigation fallback;
  registered only when `import.meta.env.PROD`.
- MIDI: `src/midi.ts` builds format 0 SMF with VLQ deltas, tempo/time-signature meta,
  drum GM map, synth channels, chain loops, velocity mapping; Session menu button
  downloads `groovebox-loop.mid`.
- Accessibility: cell keydown handlers for arrows/Home/End; `:focus-visible` outlines;
  ghost opacity 0.55; touch pointerdown starts a 350 ms hold timer then paints via
  `elementFromPoint` on pointermove; short tap falls through to click.
- Undo: chain edits and synth range sliders record one history entry per gesture; echo
  time change records history.
- Demo songs: `makeSession` accepts drum velocity map and echo settings; examples
  regenerated from the app.
- Docs: README screenshots in `docs/screenshots/`, MIT `LICENSE`, `CHANGELOG.md`.

## Risks / Trade-offs

- [Service worker stale cache] → cache version bump and network-first fallback for
  uncached requests; hashed assets change names on build.
- [Playwright browser download in CI] → cached by setup-node? install step adds time but
  ensures real browser coverage.
