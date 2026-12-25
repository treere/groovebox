# Design

## Context

Playback already goes through `ensureAudio()` (creates the context lazily, resumes if
suspended, wires a master gain and the scheduler) and `triggerVoice` / `triggerSynth`
handle one-shot synthesis at a scheduled time. Preview reuses both instead of adding a
second audio path. Gate stays `npm run check`.

## Goals / Non-Goals

**Goals:**

- Immediate audible feedback when a step is switched on or a row label is clicked.
- No change to transport state or pattern semantics.

**Non-Goals:**

- No held/sustained notes, no keyboard audition, no preview volume.

## Decisions

**Preview helper.** `async function previewSound(play: (ctx, master, time) => void)`:
awaits `ensureAudio()`, then calls `play(state.ctx, state.master, state.ctx.currentTime
+ 0.01)`. The small offset schedules the one-shot just ahead of the audio clock, same as
the scheduler's start delay. `ensureAudio()` already guards context creation, so
concurrent clicks share one context; when the context is new it is created inside the
click handler (user gesture) and resumed if suspended. `previewDrum(voice)` calls
`triggerVoice`; `previewSynth(midi)` reads the selected line's `waveform` and `cutoff`
and calls `triggerSynth`.

**Cell activation hook.** In the drum cell click handler, after toggling, if the new state
is active call `previewDrum(voice)`. In the synth cell click handler, if the new state is
active call `previewSynth(SYNTH_PITCHES[pitch])`. Deactivation never previews. Preview
does not touch the scheduler, so it works equally while stopped and while playing.

**Clickable row labels.** Drum row labels and synth pitch labels are built as
`<button type="button" class="row-label row-preview">` (reset to look like the existing
label, with `cursor: pointer` and hover color) whose click calls `previewDrum` or
`previewSynth`. The synth label previews the pitch of that row with the selected line's
settings; no pattern cell changes and the grid layout is identical because the button is
box-reset to match a div.

## Risks / Trade-offs

- [Rapid toggling creates many overlapping one-shots] → each voice has a short envelope
  (≤ 0.35 s) and the master gain stays 0.8; normal use is fine.
- [Preview before first Play creates the AudioContext outside the Play handler] → the
  call happens synchronously inside the click handler before any `await`, and
  `ctx.resume()` is awaited right after, so mobile autoplay rules are satisfied.
