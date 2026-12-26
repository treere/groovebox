# Proposal

## Why

The demo songs were dense and muddy (too many simultaneous layers, busy hats, high echo
and little level balancing). The frontend also lacked a readable About page exposing the
examples and explaining how to enter the studio.

## What Changes

- Rewrite all four demo songs: tighter musical arrangements (bass/pad/lead roles, sparse
  melodic content), lower and balanced mix levels, less echo/reverb, fewer percussion
  layers, song-appropriate kits and filter types; regenerate `public/examples/*.json`.
- Add a landing page at `index.html` with hero CTA to `app.html`, About/feature cards and
  four example cards linking to `app.html#song=<id>` and `examples/<id>.json`.
- Move the studio to `app.html` (Vite multipage build); old `/#song=` links redirect to
  `app.html#song=...`; service worker caches both pages; manifest starts at `app.html`.

## Capabilities

### New Capabilities

- `landing-page`: marketing/about landing with examples and studio entry.

### Modified Capabilities

- `demo-songs`: improved musical arrangements and balanced mixes.

## Impact

`index.html`, `app.html`, `src/landing.ts`, `src/landing.css`, `vite.config.ts`,
`public/sw.js`, `public/manifest.webmanifest`, `src/demo-songs.ts`,
`public/examples/*.json`, tests, README, CHANGELOG. Out of scope: audio samples, new songs.
