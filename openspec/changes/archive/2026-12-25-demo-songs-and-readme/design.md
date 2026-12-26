# Design

## Context

`SavedSession` (`steps`, `bpm`, `swing`, `volume`, `activeLine`, `pattern`) is validated by
`parseSession` and applied by `applySession`, which normally clears undo/redo. `Pattern`
holds 8 drum rows and `SynthLine[]` built with `createSynthLine`. See proposal.md.

## Decisions

**`src/demo-songs.ts`.** Helpers `makeDrums(steps, map)` create boolean rows for `VOICES`
from step lists; `makeLine(steps, spec)` creates a line via `createSynthLine` and fills
`notes` from `Record<pitchIndex, step[]>`; `makeSession(...)` assembles a `SavedSession`.
`DEMO_SONGS: DemoSong[]` with `{ id, name, description, build: () => SavedSession }`:

- Neon Drive — 32 steps, 112 BPM, swing 0, volume 0.8, activeLine 0. Drums: four-on-the-
  floor kick with extra 14/30, snare+clap 4/12/20/28, closed hats on even steps, open hats
  6/14/22/30, tom 19/27, rim 10/26, cowbell 16/24. Lines: bass (saw, 650 Hz, octave −2,
  reso 2.2, decay 0.28), arp lead (saw, 2600 Hz, octave 0, reso 1.6, decay 0.18, arp up,
  chords C→Am→F→G at steps 0/8/16/24), pad (triangle, 1500 Hz, octave −1, attack 0.25,
  decay 1.1, reso 0.8, level 0.5, chords at 0/16).
- Boom Bap Lounge — 16 steps, 88 BPM, swing 54, kick 0/3/8/10, snare 4/12, clap 12, hats
  even steps + 15, open hat 7, rim 7/15, tom 11; bass (square, 520 Hz, octave −2, reso
  1.6) and keys (triangle, 1900 Hz, arp up, chords C/F/G at steps 0/8/12).
- Acid Warehouse — 16 steps, 132 BPM, kick 0/4/8/12, snare 4, clap 12, hats even, open
  hats 2/6/10/14, rim 7/15, tom 11, cowbell 13; acid bass (saw, 720 Hz, octave −1, attack
  0.003, decay 0.17, reso 9.2, level 0.95) and stab (square, 2400 Hz, reso 4.5, arp down,
  chords at 4/12).
- Trap Night — 16 steps, 142 BPM, kick 0/3/6/8/11/14, snare+clap 4/12, closed hats all 16
  steps, open hats 7/15, rim 2/10, tom 9, cowbell 5/13; sub bass (square, 480 Hz, octave
  −2, reso 1.3) and bell (sine, 4200 Hz, octave +1, reso 1, level 0.7, arp down, chords
  at 0/8).

**Main.** `applySession(session, resetHistory = true)` keeps existing import behaviour
(reset history) while song loads call `recordHistory(); applySession(build(), false)`;
docs/UI use `buildDemoSession(song)`. Add a `Song…` select (`aria-label="Demo song"`,
placeholder disabled selected) in a `.control` group labelled `Song` appended to the
structure toolbar group next to Steps. On change: record history, apply with history kept,
reset select value.

**Examples.** Generate `examples/<song-id>.json` by loading each song in the app and
reading `localStorage` (version 7 session), then commit them; README documents both the
dropdown and Session → Import route.

**README.md.** English documentation: overview/features, quick start commands, interface
guide (header, Drums, Synth Tone/Shape, Session menu, Song selector), keyboard shortcuts
(Space, Ctrl/Cmd+Z, Ctrl/Cmd+Shift+Z / Ctrl+Y), sound design tips, demo songs table,
session JSON and share link formats, architecture/file map, OpenSpec workflow and checks.

## Risks / Trade-offs

- [Adding another toolbar control] → one compact select in the Steps group, no new row.
- [Demo data drifting from examples] → examples generated from the loaded app session.
- [Undo of song load must restore everything] → `recordHistory()` snapshot covers steps,
  bpm, swing, volume, pattern, active line; `applySession(..., false)` preserves stacks.
