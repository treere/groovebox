# Design

## Context

State lives in `main.ts` module variables (`steps`, `pattern`, `activeLine`) plus the
tempo and swing sliders. Pattern already exposes pure helpers for creating, resizing and
editing (`emptyPattern`, `resizePattern`, `presetDrums`). See proposal.md for
motivation.

## Goals / Non-Goals

**Goals:**

- One versioned payload, validated strictly, restored before the first render.
- Explicit save calls after each mutation, no timers/debouncing needed.

**Non-Goals:**

- No migrations across schema versions (version mismatch -> fallback defaults).
- No UI, no quota handling beyond swallowing storage errors.

## Decisions

**Module `src/storage.ts`.** Storage key `drum-machine/session`, envelope
`{ version: 1, steps, bpm, swing, activeLine, pattern }`. `saveSession(session)` clamps
nothing itself — writes exactly the validated shape produced by the app — and wraps
`localStorage.setItem` in try/catch so private mode/quota never breaks interaction.
`loadSession()` returns `SavedSession | null`: reads the key, parses JSON, validates with
`parseSession`; any failure returns `null`.

**Validation (`parseSession`).**
- `version === 1`;
- `steps` is one of `STEP_COUNTS` (8/16/32);
- `bpm` and `swing` finite numbers (clamped on read to 40–240 and 0–100 via existing
  `clamp`);
- `pattern.drums` has every voice from `VOICES` as a boolean array of length `steps`;
- `pattern.lines` is a non-empty array; each line has a valid `waveform`
  (`sine|triangle|sawtooth|square`), finite `cutoff` (clamped 200–8000) and `notes` with
  one boolean array of length `steps` per `SYNTH_PITCHES` row;
- `activeLine` is an integer within the lines range (otherwise 0).

`main.ts` seeds `steps`, `pattern`, `activeLine` and the tempo/swing input values from
`loadSession() ?? defaults` before building the DOM. `persist()` writes
`{ steps, bpm: currentBpm(), swing: currentSwing(), activeLine, pattern }` and is called
at the end of every mutating handler: drum/synth cell clicks, preset load, step-count
change, line select/add/remove, waveform/cutoff changes, tempo and swing input.

**Storage availability.** All access is inside try/catch; a browser that blocks storage
simply runs the app without persistence.

## Risks / Trade-offs

- [localStorage writes on every slider input can be frequent] → payload is a few KB and
  writes are synchronous only on user events; acceptable for this app.
- [Stored data from an older broken build] → strict validation falls back to defaults, so
  the app always starts usable.
- [Schema changes later] → version bump; old payload ignored cleanly until a future change
  adds migration.
