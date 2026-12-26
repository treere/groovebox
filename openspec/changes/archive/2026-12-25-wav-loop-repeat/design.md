# Design

## Context

`renderSessionWav({ steps, bpm, swing, volume, pattern })` schedules one loop then a 1.5 s
tail in an `OfflineAudioContext`. See proposal.md.

## Decisions

`RenderOptions` gains `repeats: number`. `repeats = max(1, floor(options.repeats))`;
duration `START_DELAY + loopDuration * repeats + TAIL`. Schedule with nested loops:
`time = START_DELAY + repeat * loopDuration + step * stepDuration + swingOffset for odd
steps`, triggering the same drum/synth logic for every repeat.

UI adds a `<select class="loop-repeat" aria-label="WAV loop repetitions">` with options
1x/2x/4x appended next to the export button; `exportWav()` passes
`repeats: Number(repeatsSelect.value) || 1`. A failed/unknown value falls back to 1.

## Risks / Trade-offs

- [4 repeats at 32 steps and 40 BPM is a long render] → offline rendering is much faster
  than real time; the chip shows `Rendering…` while busy.
