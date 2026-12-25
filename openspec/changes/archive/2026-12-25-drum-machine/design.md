# Design

## Context

Greenfield repository: no code exists yet. See proposal.md for motivation and the delta
spec `drum-sequencer` for the behaviour contract. Constraints: Vite + TypeScript strict,
plain DOM and CSS, no UI framework, no runtime dependencies, sound synthesized in code.
The gate is `npm run check` (typecheck + Biome + build).

## Goals / Non-Goals

**Goals:**

- A small module split that keeps timing math, synthesis and DOM rendering separate.
- Rock-solid rhythm on desktop and mobile Chrome/Safari with no sample assets.

**Non-Goals:**

- No persistence, no URL state, no service worker/offline caching strategy beyond the
  normal static bundle.
- No automated browser tests: the gate is typecheck + lint + build, timing is verified
  by ear and by a manual checklist on the phone.

## Decisions

**Module split.** `src/pattern.ts` holds the `Pattern` type (a boolean per voice per
step), preset data and toggle/load helpers (pure functions). `src/voices.ts` exposes
`triggerVoice(ctx, destination, voice, time)`. `src/scheduler.ts` owns tempo, swing,
lookahead timing and the visual queue. `src/main.ts` builds the DOM grid, wires clicks
to pattern state and starts/stops the scheduler. Pure timing helpers (`stepDuration`,
`stepTime`) live in `scheduler.ts` and take BPM/swing as arguments so the math stays
independent of the audio clock.

**Scheduling: lookahead scheduler.** A `setInterval` of 25 ms wakes the scheduler, which
schedules every step whose time falls within the next 100 ms window on
`AudioContext.currentTime`, then advances its position. Relying on `setInterval` alone
to trigger sound jitters under load; relying on a `requestAnimationFrame` loop stops in
background tabs; scheduling ahead on the audio clock gives sample-accurate timing while
the JS timer only needs to stay roughly on time. The scheduler keeps a small queue of
`{ step, time }` entries; a `requestAnimationFrame` loop highlights the column of the
last entry whose `time <= ctx.currentTime`. The queue is cleared on stop, which also
clears the highlight.

**Tempo and swing math.** One step is a sixteenth note:
`stepDuration = 60 / bpm / 4` seconds (120 BPM → 0.125 s, 40 BPM → 0.375 s,
240 BPM → 0.0625 s). Each step's scheduled time is the previous step's time plus
`stepDuration`. For odd-indexed steps (steps 1, 3, 5 … 15), the time is shifted later by
`swingDelay = stepDuration * (swing / 100) * 0.5`, with `swing` clamped to 0–100.
Even-indexed steps stay on the straight grid, so swing 0 is a uniform grid and swing 100
puts each odd step halfway to the next even step peaks. Swing and BPM changes take effect
on the next step scheduled (the schedule is computed per step, not per bar).

**Synthesis recipes** (initial parameters; all envelopes use `exponentialRampToValueAtTime`
to 0.001, gains start at `setValueAtTime` at the note time):

- **Kick**: sine oscillator, frequency ramps exponentially 150 Hz → 45 Hz in 0.12 s,
  gain 1.0 → 0.001 in 0.35 s, oscillator stopped at `time + 0.4`.
- **Snare**: triangle oscillator at 180 Hz with gain 0.4 decaying in 0.1 s, plus a white
  noise source through a highpass at 1500 Hz with gain 0.8 decaying in 0.18 s.
- **Clap**: white noise through a bandpass at 1100 Hz (Q 0.8); gain envelope has three
  10 ms bursts spaced 12 ms apart (0.7 each) followed by a final decay to 0.001 in
  0.18 s. Implemented as scheduled gain steps on a single source.
- **Closed hat**: white noise through a highpass at 7000 Hz, gain 0.6 decaying in 0.05 s.
- **Open hat**: white noise through a highpass at 7000 Hz, gain 0.6 decaying in 0.35 s.
- **Tom**: sine oscillator, frequency ramps 180 Hz → 90 Hz in 0.15 s, gain 0.9 → 0.001
  in 0.3 s.

A single 1-second white-noise `AudioBuffer` is generated once per context and reused
across noise voices. Every voice connects to a master `GainNode` (0.8) into
`ctx.destination`.

**Audio unlock.** The `AudioContext` is created lazily inside the first Play click
handler and `ctx.resume()` is awaited if state is `suspended`; no context is built at
page load, so no autoplay warning fires on mobile.

**UI.** DOM built from template data: a CSS grid of 6 rows × 16 step buttons plus a
header row with step numbers. Step buttons carry `aria-pressed` and a class for active
state; the playing column gets a highlight class toggled off the previous column each
frame. Cells are at least 32 px on mobile, layout scrolls horizontally if narrow. A
header bar holds Play/Stop, BPM number input with range slider (40–240), swing slider
(0–100), and preset buttons.

**Defaults taken because the questions came back unanswered.** English artifacts and UI
(same as the latest browser project); essential scope, no pattern chaining or export.

## Risks / Trade-offs

- [Mobile browsers block audio without a gesture] → context created and resumed only
  inside the Play click handler.
- [Background tabs throttle JS timers, causing late steps] → 100 ms lookahead absorbs
  normal throttling; if the tab sleeps long, the scheduler skips ahead to the next step
  time rather than firing a burst of overdue notes.
- [Headphone clicks from abrupt gain stops] → every envelope ramps to 0.001 and
  oscillators are stopped after their ramp.
- [No automated timing tests] → timing helpers are small pure functions; verified by ear
  and via a manual checklist in tasks.
