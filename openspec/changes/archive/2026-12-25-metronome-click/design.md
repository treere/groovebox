# Design

## Context

`triggerVoice` and `triggerSynth` schedule one-shots at explicit times from the scheduler
callback; `metronomeOn` is transient UI state. See proposal.md.

## Decisions

`triggerClick(ctx, output, time, accent)` in `voices.ts`: sine oscillator at 1500 Hz
(accent) or 1000 Hz, peak gain 0.3/0.2 with exponential decay to 0.001 over 0.04 s,
oscillator stopped at `time + 0.06`.

`main.ts` adds `let metronomeOn = false;` and a `Click` chip after Redo styled as a
history chip with an active state (`.history-button.click-button.active`). The scheduler
callback runs `if (metronomeOn && step % 4 === 0) triggerClick(ctx, master, time, step === 0);`
before drums/synth. Toggle updates class and `aria-pressed` only. `render.ts` never calls
`triggerClick`, so exports are unaffected.

## Risks / Trade-offs

- [Accent detection with variable step counts] → beat positions are always multiples of 4
  from step 0, so step 0 is the loop downbeat for 8/16/32 steps.
- [Click audible over drums] → short 40 ms 1 kHz beep at moderate gain; user can toggle off.
