# Design

## Context

`createSynthBus` had one shared echo delay; `triggerLineStep` sent all lines to
`echoInput`. See proposal.md.

## Decisions

- Model: `SynthLine.delaySteps: 0 | 1 | 2 | 3 | 4` default 0; storage v17 validates integer
  0–4; share `dt`; clone/resize/duplicate copy.
- `line-delay.ts`: `createLineDelay(ctx, master, bpm, steps, mix, feedback)` builds
  input -> delay -> wet -> master with feedback loop; `updateLineDelay` sets delay time
  `steps * stepDuration(bpm)`, wet mix and feedback.
- Render: per-line delay array created/updated per loop with slot BPM and line time or
  global echo time; `triggerLineStep` receives the line delay input.
- Live: `AudioState.lineDelays` lazily creates per-line delays in scheduler; `updateEchoAudio`
  updates existing delays; global echo nodes remain for compatibility.
- UI: Mod panel select `Synth delay time` (Global, 1/16, 1/8, 3/16, 1/4), synced per line,
  updates echo audio and persists.
- Tests: storage/share round-trip/defaults; e2e select persistence; examples regenerated.

## Risks / Trade-offs

- [More delay nodes per line] → one delay chain per active line, created lazily.
- [Global echo time control still exists] → lines set to Global follow it; per-line
  overrides independent.
