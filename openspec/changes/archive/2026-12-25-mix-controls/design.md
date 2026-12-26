# Design

## Context

`SynthLine` holds `{ waveform, cutoff, octave, decay, muted, notes }`; playback and WAV
render skip muted lines. Master gain is created at 0.8 in `ensureAudio` and in
`renderSessionWav`. Storage is version 3. See proposal.md.

## Goals / Non-Goals

**Goals:**

- Minimal mixing: one Solo chip and one Volume slider; no per-line faders.
- One schema bump (v4) carrying both additions with migration defaults.

**Non-Goals:**

- No drum mute/solo, no per-line volume, no solo/mute keyboard shortcuts.

## Decisions

**Solo state and audibility.** `SynthLine` gains `solo: boolean` (default false;
preserved by `resizePattern` and `clonePattern`). A pure helper
`isLineAudible(lines, line)` in `pattern.ts` returns `lines.some((l) => l.solo) ? line.solo
: !line.muted`. Playback callback and `renderSessionWav` use it; previews ignore it.
`renderLineTabs` adds a `Solo` chip (`.synth-tab.synth-solo`, `aria-pressed`, `active`
class) after Mute; clicking calls `toggleSolo()` which records history (like mute),
flips `currentLine().solo` and calls `refreshSynthLineUi()`. Tabs of soloed lines get a
`soloed` class with a gold border/tint.

**Master volume.** Constant `DEFAULT_MASTER_VOLUME = 0.8`; main state `let volume =
saved?.volume ?? DEFAULT_MASTER_VOLUME`. Header controls add a `Volume` range
(`aria-label="Volume"`, min 0, max 100, step 1, value `round(volume*100)`) with readout
`NN%`. On input: clamp, update `volume`, set `audio.master.gain.value = volume` when a
context exists, update readout and `persist()`. `ensureAudio` creates the master gain with
`master.gain.value = volume`; `persist()` includes `volume`; `exportWav()` passes
`volume` to `renderSessionWav`, whose `RenderOptions` gains `volume` and sets master gain
to it.

**Storage.** `STORAGE_VERSION = 4`, supported `[1, 2, 3, 4]`. Per line, `solo` defaults
to false when missing (v1-v3) and must be boolean when present. Session `volume` defaults
to 0.8 when missing and must be a finite number clamped to 0–1 when present. `SavedSession`
gains `volume: number`; default session uses 0.8.

**Undo.** Solo toggles call `recordHistory()` before flipping, so snapshots restore solo
state along with the rest of the pattern.

**Mobile layout.** Under 560 px, `.synth-tools` and `.synth-tabs` get `width: 100%` so the
extra chips wrap as a full-width cluster instead of leaving a lone button.

## Risks / Trade-offs

- [Soloed line that is also muted plays because solo overrides mute] → documented in the
  spec; the Mute chip stays visibly active so the state is clear.
- [Extra chips increase header wrap on phones] → full-width tools cluster on small screens.
- [Volume change during playback] → setting `gain.value` is immediate and click-free enough
  for user-initiated slider moves; persisted with each input event like tempo.
