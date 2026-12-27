# Groovebox

![Groovebox demo](docs/screenshots/demo.gif)

A complete browser groovebox — drum machine, multi-line synth and step sequencer — built
with the Web Audio API. Everything you hear is synthesized in code: no samples, no audio
files, no runtime dependencies, no backend.

**Live demo:** https://treere.github.io/groovebox/  
**Repository:** https://github.com/treere/groovebox

![Groovebox desktop](docs/screenshots/desktop.png)

- 8 synthesized drum voices with a configurable step grid (8 / 16 / 32 steps)
- Multi-line melodic synth (up to any number of lines) with arpeggiator, sound presets,
  transpose, resonance, attack/decay, per-line level, mute/solo, vibrato, filter envelope,
  tempo-synced echo and convolution reverb
- Four pattern slots (A/B/C/D) with independent step count and BPM each, plus a chain
  (for example `A A C B`) for real arrangements
- Per-step velocity brush (Normal, Accent, Ghost) for drums and synth notes
- Per-step synth note length (0.5, 1, 2 or 4 steps) set for the selected active step from
  the Performance panel; sustained cells show a badge and playback/export hold the note
  for length × step duration
- Built-in demo songs and importable example sessions
- WAV export (1×/2×/4× loops), shareable links, JSON session import/export
- Undo/redo (including tempo, swing, volume and step count), autosave in `localStorage`
- Responsive, sectioned UI designed for desktop and phone
- Installable PWA with offline cache (manifest + service worker)
- MIDI export of the current pattern or chain (drums on channel 10, synth lines on channels 1–15)
- Drum mix per voice (mute, solo, volume) and ZIP stems export (one WAV per drum voice and synth line)
- Web MIDI input (GM drum notes and synth notes on the active line) with Record into the pattern
- Computer-keyboard drum pads (1–8), clickable chain chips, duplicate slot, master limiter and an offline indicator

## Quick start

```bash
npm install
npm run dev      # local dev server (Vite)
npm run check    # typecheck + Biome lint/format + production build
npm run preview  # serve the production build on http://127.0.0.1:4173
```

The app is static: `npm run build` emits `dist/` that can be hosted on any static host.

## Deployment

The site is published on GitHub Pages at https://treere.github.io/groovebox/ from the
single `main` branch through GitHub Actions (`.github/workflows/deploy.yml`). On every
push to `main` the workflow installs dependencies with `npm ci`, runs `npm run check`
(strict typecheck, Biome lint/format and production build) and publishes `dist/` with the
official `actions/configure-pages`, `actions/upload-pages-artifact` and
`actions/deploy-pages` actions. Vite uses a relative `base` so the same build works
locally and under the `/groovebox/` path.

## Interface guide

The workspace is organized in sections so controls are easy to find:

### Header

- **Top row** — title, transport (**Play/Stop**, **Undo**, **Redo**, **Click** metronome)
  and the **Session** menu on the right.
- **Toolbar** — grouped controls:
  - **Tempo** (40–240 BPM: slider, readout, numeric input, **Tap** tempo button)
  - **Swing** (0–100%)
  - **Volume** (master 0–100%)
  - **Steps** (8, 16, 32)
  - **Examples** dropdown with the built-in demo songs

### Drums

The Drums section header has:

- **Preset…** dropdown — loads a drum preset (`Four on the Floor`, `Boom Bap`, `Trap`,
  `Techno`), adapted to the current step count
- **Random** — fills drums and the selected synth line with a new groove
- **Clear** — clears all notes
- **Mix** menu — per-voice Mute, Solo, volume (0–100%), pan (L/R) and reverb send (0–100%) for the drum rows
- **Samples** menu — import an audio file (WAV/MP3/OGG) for any drum voice, trim start/end 0–100%, clear to return to synthesis; audio is stored locally in IndexedDB and used in playback/WAV/stems (not in share links).
- **Sound** menu — per-voice Tune (−12…+12 st), Decay (0.25×–2.5×), Tone (0–100%) and Kit presets (808, 909, Lo-fi) for the drum rows

The grid has one row per voice: Kick, Snare, Clap, Closed Hat, Open Hat, Tom, Rim,
Cowbell. Click/tap a cell to toggle it; drag across cells to paint a run of steps. Click
a row label to preview that voice. Beat columns (1, 5, 9, 13) are tinted.

### Synth

- **Line tabs** — select a synth line; **+ Add** creates a new line; **Mute** and **Solo**
  control audibility; the **Line** menu holds **Duplicate** and **Remove**.
- **Tone** panel — **Sound** preset (`Bass`, `Lead`, `Pluck`, `Pad`, `Acid`, `Bell`),
  **Waveform** (sine/triangle/sawtooth/square), **Cutoff** (200–8000 Hz), **Resonance**
  (0.1–12), **Level** (0–100%).
- **Tone** panel also has **Filter** type (lowpass, bandpass, highpass) per synth line.
- **Shape** panel — **Octave** (−2…+2), **Transpose** (−12…+12 semitones), **Decay**
  (0.05–1.2 s), **Attack** (1–500 ms), **Arp** (`off` / `up` / `down`).
- **Mod** panel — **LFO sync** (Off, 1/4, 1/8, 1/16 at current BPM), **LFO target** (Off/Cutoff/Level), **LFO rate** (0.1–10 Hz), **LFO depth** (0–100%), **Vibrato** depth (0–100%), **Rate** (0.5–12 Hz), **Delay send**
  (0–100% to the echo bus, default 100%), **Delay time** (Global or 1/16–1/4 per line)
  and **Filter env** (0–100%, filter cutoff envelope over the decay time).
- **FX** panel — **Chorus** (mix/rate/depth) and **Phaser** (mix/rate/depth) on the synth bus, plus tempo-synced synth echo (**Echo** mix 0–100%, **Feedback** 0–80%,
  **Time** `1/16`/`1/8`/`3/16`/`1/4`) and convolution **Reverb** (**Reverb** mix 0–100%,
  **Size** 0.3–4 s). Drums stay dry; previews, playback, WAV and stems share the same
  synth bus.
- The 12-row synth grid covers one chromatic octave (labels follow octave/transpose).
  Click a row label to preview that pitch. With **Arp** set to `up` or `down`, notes
  sharing a step are played sequentially, evenly spaced within the step.

### Patterns, chain and velocity

- **Pattern A/B/C/D**: each slot keeps its own drums, synth lines, levels, velocities,
  step count and BPM. Switching slots is undoable and restores that slot's grid and tempo.
  **Duplicate slot** in the Session menu copies the active slot to the next slot (A→B→C→D→A).
  Chain chips under the Chain input are clickable to remove a step.
- **Drum pads**: keys `1`–`8` trigger kick, snare, clap, closed hat, open hat, tom, rim and
  cowbell with the current velocity brush (recorded while Rec + play are armed).
- **Performance**: Perf menu brush sets per-step probability (0–100%), ratchet (1–4 hits per step) and humanize (timing jitter 0–100%) on activated drum/synth cells. Its **Note length** selector sets the selected active synth step to ½, 1, 2 or 4 steps (default 1); sustained cells show a small badge (`2`/`4`) and half-step cells show `½`, with playback and export holding the note for length × step duration.
- **Workflow**: copy/paste slot, named session library (localStorage), shortcuts overlay (`?`), light/dark theme toggle.
- **First-run tour**: a 3-step spotlight tour (grid → Play → Examples) appears on first visit, persists dismissal in localStorage and can be replayed from the `?` shortcuts panel.
- **Empty-state quick start**: when no drums/synth notes exist, a banner offers a one-tap **Four-on-the-floor** groove.
- **Reduced motion**: CSS respects `prefers-reduced-motion`; playhead ring is stronger.
- **Fill**: header toggle arms a snare/tom fill on the last beat of each loop (persisted, excluded from exports).
- **Simple mode**: header toggle hides advanced controls (MIDI/CC Learn/Sync, Performance, Samples, Song mode, Quantize/Accent, Mod/FX panels) and persists; toggle back for the full studio.
- **Collapsible panels**: click Tone/Shape/Mod/FX titles to collapse or expand each synth panel; LFO rate/depth disable when LFO target is Off.
- **Grid legend**: Active step / Ghost velocity / Beat marker dots under the drum grid; clearer labels (Song mode, Performance, Line options, Load example, Bar (16)/Half-bar (8)).
- **Mobile preview**: the landing uses a dedicated portrait screenshot (`public/demo-mobile.png`) on ≤560 px; the studio synth panels behave as a single-open accordion on mobile.
- **Mobile 8×2 grid**: on ≤700 px the drum grid defaults to an 8-column compact layout (steps wrap into rows of 8, no horizontal scroll); toggle with the **8×2** button; the synth piano roll keeps horizontal scroll with a right-edge fade affordance.
- **Shared player**: `player.html#p=…` (or `#z=…`) renders the shared session to WAV and loops it with one Play button, linking to the editor; example cards include **Remix** links opening the app in Simple mode (`?simple=1#song=…`).
- **Landing demo**: the hero **▶ Play demo** button synthesizes a short 124 BPM kick/snare/hat/bass loop in the browser (no audio asset) and toggles to Stop.
- **Shared theme**: the landing header **Theme** button and the studio **Theme** button share `groovebox/theme` (light/dark) in localStorage.
- **Mobile**: sticky one-row transport (horizontally scrollable), 40 px step cells, 40–44 px
  controls, compact toolbar and swipe hints above/below each horizontally scrollable grid.
- **Chain**: type letters A–D (spaces ignored, max 8). With a chain set, playback plays
  each slot in order with its own steps/BPM, advancing at every loop boundary and
  updating the visible slot; WAV/MIDI/stems export renders the chain. Empty chain loops
  the active slot.
- **Song**: the Song menu builds an ordered list of sections (slot A–D + repeats 1–16,
  reorder/remove/clear). When sections exist they replace Chain in playback and export.
- **Velocity brush**: Normal toggles cells on/off at normal level; Accent or Ghost applies
  that level (clicking a cell already at that level turns it off). Accent is 1.4× and ghost
  0.45× gain in preview, playback and export; accents are highlighted, ghosts dimmed.

### Session menu

- **WAV loops** — 1×, 2× or 4× repetitions for export
- **Export WAV** — renders the current loop (tempo, swing, volume, mute/solo, synth
  settings and arps included) to `drum-machine-loop.wav` (16-bit stereo, 44.1 kHz)
- **Export MIDI** — downloads `groovebox-loop.mid` with the current pattern or chain
  (drums on channel 10, synth lines on channels 1–15, velocities from accent/ghost)
- **Export stems** — downloads `groovebox-stems.zip` with one WAV per drum voice
  (`kick.wav` … `cowbell.wav`) and synth line (`synth-1.wav` …), chain included
- **Share** — copies a link with the whole session encoded in the URL hash
- **Export JSON** / **Import** — download or load a `drum-machine-session.json` file

## Keyboard shortcuts

| Key                                      | Action                                   |
| ---------------------------------------- | ---------------------------------------- |
| `Space`                                  | Play / Stop (ignored inside form fields) |
| `Ctrl/Cmd + Z`                           | Undo                                     |
| `Ctrl/Cmd + Shift + Z` or `Ctrl/Cmd + Y` | Redo                                     |

## Install as an app

Groovebox ships a web app manifest and a service worker: after the first load in a
production build you can install it from the browser (Add to Home Screen / Install app)
and reopen it offline. The service worker caches the app shell and hashed assets; it is
registered only in production builds.

## Demo songs

Pick a song in the **Examples** dropdown; it loads drums, synth lines, tempo, swing, volume
and step count as a single undoable edit. You can also open an example directly with a
direct link: `#song=<id>` (ids: `trap-night`, `boom-bap-lounge`, `neon-drive`,
`deep-house-sunrise`, `acid-warehouse`, `jungle-runner`, `dubstep-wobble`,
`afrobeat-sunrise`, `reggaeton-fuego`), e.g. `app.html#song=jungle-runner`. Unknown ids
fall back to the saved session.

| Song            | BPM            | Steps | Notes                                                        |
| --------------- | -------------- | ----- | ------------------------------------------------------------ |
| Neon Drive      | 112            | 32    | Synthwave: 909-style kit, band-pass arp lead, pad            |
| Boom Bap Lounge | 88 (swing 54%) | 16    | Lo-fi kit, upright bass and band-pass arpeggiated keys       |
| Acid Warehouse  | 132            | 16    | 909-style kit, acid bass and high-pass descending stabs      |
| Trap Night      | 142            | 16    | 808 kit, fast hi-hats, dry sub bass, band-pass bell arpeggio |

The demo sessions also exercise the latest sound controls: drum kits with per-voice
tune/decay/tone shaping, drum pan and volume in the Mix menu, synth filter types
(lowpass/bandpass/highpass) and per-line delay sends.

The same sessions are bundled as JSON files in [`public/examples/`](public/examples) and are served by the app at `./examples/<name>.json`:

- `public/examples/neon-drive.json` (live: `https://treere.github.io/groovebox/examples/neon-drive.json`)
- `public/examples/boom-bap-lounge.json` (live: `https://treere.github.io/groovebox/examples/boom-bap-lounge.json`)
- `public/examples/acid-warehouse.json` (live: `https://treere.github.io/groovebox/examples/acid-warehouse.json`)
- `public/examples/trap-night.json` (live: `https://treere.github.io/groovebox/examples/trap-night.json`)

Load them through **Session → Import** (or the Song dropdown). Import validates the
file strictly; invalid files show `Import failed`.

## Session data and storage

- **Autosave**: every edit is stored under `localStorage["drum-machine/session"]`
  (version 20) and restored on reload. Older versions (1–19) are migrated with defaults for
  new fields.
- **Session JSON**: `{ version, steps, bpm, swing, volume, activeLine, pattern,
  otherPattern, activeSlot, chain, echoMix, echoFeedback, echoSteps, reverbMix, reverbSize,
  slots, slotSteps, slotBpm }` where each pattern
  has `drums`, `drumVelocity`, `drumMix` and `lines` (synth lines with waveform, cutoff, octave,
  transpose, decay, attack, resonance, level, arp, vibratoDepth, vibratoRate, filterEnv,
  muted, solo, notes, velocity, noteLength).
- **Share links**: compact encoding of the session in the URL hash (`#p=…`); opening a
  link loads the session and saves it locally.

## Architecture

Zero runtime dependencies; Vite + TypeScript (strict) + plain DOM/CSS + Web Audio.

| File                    | Role                                                                 |
| ----------------------- | -------------------------------------------------------------------- |
| `index.html`            | App shell                                                            |
| `src/main.ts`           | UI construction, events, history, persistence, export/share/import   |
| `src/pattern.ts`        | Pattern model (`Pattern`, `SynthLine`), presets, toggles, randomizer |
| `src/voices.ts`         | Synthesized drum voices, synth voice, metronome click                |
| `src/scheduler.ts`      | Lookahead scheduler, step duration and swing math                    |
| `src/synth-playback.ts` | Shared step trigger (including arpeggiator) for live and render      |
| `src/synth-presets.ts`  | Synth sound preset table and applier                                 |
| `src/demo-songs.ts`     | Built-in demo song definitions                                       |
| `src/render.ts`         | Offline render and WAV encoder                                       |
| `src/storage.ts`        | Versioned `localStorage` validation and migration                    |
| `src/share.ts`          | Share link encode/decode                                             |
| `src/style.css`         | Layout, sections, responsive styles                                  |

Playback uses a lookahead scheduler; WAV export reuses the same voice/synth/arp routines
inside an `OfflineAudioContext`, so the exported file matches live playback (metronome
click is excluded).

## PR previews and custom domain

- PRs run `PR Preview`: builds/tests, uploads `preview-dist-pr-<n>`, and if
  `CLOUDFLARE_API_TOKEN` + `CLOUDFLARE_ACCOUNT_ID` secrets are configured deploys to
  `https://pr-<n>.groovebox-preview.pages.dev` and comments the link.
- Custom domain steps: [`docs/custom-domain.md`](docs/custom-domain.md).

## Development workflow (OpenSpec)

Features are tracked as OpenSpec changes in `openspec/`:

```bash
openspec list
openspec validate --all --strict
```

Each change has `proposal.md`, `design.md`, `tasks.md` and spec deltas; after
implementation the delta is synced into `openspec/specs/<capability>/spec.md`, the change
is moved to `openspec/changes/archive/<date>-<name>/` and committed. Current capabilities:
`arrangement`, `audio-export`, `demo-songs`, `drum-sequencer`, `groove-generator`,
`keyboard-shortcuts`, `melodic-synth`, `session-files`, `session-persistence`, `share-link`,
`sound-preview`, `step-velocity`, `synth-fx`, `undo-redo`, `workspace-layout`.

The quality gate before every commit is `npm run check` (strict typecheck, Biome lint and
format, production build). Tests live in `tests/`: Vitest unit tests cover the pattern
model, storage migration, share links and demo songs; Playwright e2e tests cover the
production build (direct song links, slots/chain/velocity/echo persistence, keyboard
navigation, MIDI/WAV export and PWA assets). Run them with `npm test` (or
`npm run test:unit` / `npm run test:e2e`).

See [CHANGELOG.md](CHANGELOG.md) for the feature history and [LICENSE](LICENSE) for the
MIT license.
