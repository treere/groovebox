# Design

## Context

createSynthBus fed synthBus directly to master, echo delay and reverb; triggerSynth
connected gain to one output; triggerVoice connected scaled gain directly to output.
See proposal.md.

## Decisions

- Model: `SynthLine.delaySend` default 1; `DrumMix.pan` default 0; storage v12/share keys
  `ds`/`dm.p`; clone/resize/duplicate copy; examples regenerated to v12.
- Synth bus: `createSynthBus` adds `echoInput` gain feeding echoDelay; `synthBus` remains
  dry to master and reverb; returns `echoInput`. `triggerSynth` accepts optional
  `{node, gain}` send; `triggerLineStep` passes `echoInput` with line.delaySend. Global
  echoMix/feedback/time still shape the shared echo bus.
- Drums: `triggerVoice` accepts pan and inserts a StereoPannerNode when pan != 0; render,
  live scheduler and preview pass `drumMix[voice].pan`.
- UI: Mod panel adds Delay send range; Mix rows add a pan range with gesture-level undo;
  sync functions update values on line/slot/session changes.
- Tests: storage/share round-trip and defaults; e2e drum mix test sets pan and checks
  persistence; existing audio/export tests cover graph construction.

## Risks / Trade-offs

- [More nodes per note when send > 0] → one gain node per note only when delaySend > 0.
- [Legacy share links] → missing `ds` defaults to 1 and missing pan to 0, preserving
  previous global echo behavior.
