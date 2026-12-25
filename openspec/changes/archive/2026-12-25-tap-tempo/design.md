# Design

## Context

Tempo is a range input (`bpmInput`) with a readout (`bpmReadout`) and a shared update
pattern: set `bpmInput.value`, update readout, call `audio?.scheduler.setBpm(value)` and
`persist()`. See proposal.md.

## Goals / Non-Goals

**Goals:**

- Tiny UI addition inside the existing Tempo group, deterministic timing math.

**Non-Goals:**

- No keyboard shortcut, no confidence indicator, no audio-synced tap.

## Decisions

**Timing.** `performance.now()` timestamps in a `tapTimes` array. On each tap: if the
last timestamp exists and `now - last > 2000`, clear the array first; push `now`; keep at
most 5 entries (shift oldest). With at least 2 entries, compute the average of consecutive
differences (excluding any interval > 2000 which cannot happen after the reset) and call
the shared `applyTempoFromTap(60000 / average)`.

**Update path.** `applyTempoFromTap(value)` clamps to 40–240, rounds, writes
`bpmInput.value`, updates `bpmReadout` (`${value} BPM`), calls
`audio?.scheduler.setBpm(value)` and `persist()`. History is not recorded (tempo is not
part of undo history).

**UI.** Capture the group returned by `makeControl('Tempo', bpmInput, bpmReadout)` and
append a `.tap-button` chip (`Tap`, `aria-label="Tap tempo"`, `title="Tap tempo"`). CSS:
small chip matching preset buttons, `align-self: flex-start`, compact padding.

## Risks / Trade-offs

- [Double-tap accidentally changes tempo] → requires at least two taps within 2 s; a
  single tap does nothing.
- [Tempo jumps wildly on sloppy taps] → averaging up to 5 taps smooths intervals and the
  result is clamped.
