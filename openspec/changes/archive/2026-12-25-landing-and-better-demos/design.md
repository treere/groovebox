# Design

## Context

Vite had a single `index.html`; demo songs layered many notes and layers with echo/reverb
levels that masked the mix. See proposal.md.

## Decisions

- Demo songs: Neon Drive (112 BPM, A minor, 909): root bass eighths Am–F–C–G, sustained
  pad triads, sparse 8-note lead bandpass, kick/snare/closed hats + 2 open hats, hat
  volume 0.35/pan 0.18, echo .22/reverb .18. Boom Bap (88, swing 54, D minor, Lo-fi):
  triangle bass D/G, soft keys Dm/Gm chord hits bandpass delay .25, sparse rim, hats
  .35/pan -.15. Acid Warehouse (132, C minor, 909): four-on-floor kick+clap, ghost hats,
  acid line root/7/10/3 with delay .35, single highpass C-minor stab chord on steps 4/12
  at low level. Trap Night (142, F# minor, 808): sine sub bass roots, sparse 4-note bell
  bandpass delay .55, snare only (no clap), hats accents/ghosts volume .32/pan .15.
- `makeSession` gains `drumMixOverrides`; duplicate object keys in line hits merged.
- Landing: `index.html` + `src/landing.ts` (redirect + SW registration) +
  `src/landing.css`; `app.html` reused from previous studio HTML; Vite rollup input
  `{main: index.html, app: app.html}`; manifest `start_url: ./app.html`; SW cache v3
  precaches both HTML + assets/demo.gif and navigation fallback picks app.html vs index.
- Tests: e2e goes to `/app.html`; new tests cover landing cards/CTA and old #song
  redirect; unit test asserts drums/pan/volume/filter/delay showcase and JSON sync.

## Risks / Trade-offs

- [Old bookmarks to `/`] → landing has prominent CTA; old #song links redirect.
- [Larger asset list in SW precache] → v3 cache includes both pages and demo gif (~300 KB).
