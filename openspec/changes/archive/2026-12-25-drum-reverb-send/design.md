# Design

## Context

`createSynthBus` connected synthBus directly to the convolver; `triggerVoice` had no send
path. See proposal.md.

## Decisions

- Model: `DrumMix.reverbSend` default 0; storage v14 parses/clamps; share `dm.r` percent;
  clone/resize copy.
- Graph: `createSynthBus` adds `reverbInput` gain -> convolver; synthBus connects to
  reverbInput (preserving synth reverb); returns reverbInput.
- `triggerVoice` accepts optional `{node, gain}` send like `triggerSynth`; render and live
  scheduler pass `{node: reverbInput, gain: drumMix[voice].reverbSend}`. Preview stays dry.
- UI: Mix row adds reverb send range (aria `${Voice} reverb send`), gesture-level undo,
  sync on slot/session/restore; panel min-width 520px.
- Demo songs set snare/clap sends 0.2–0.3; examples regenerated to v14.

## Risks / Trade-offs

- [Extra gain node per hit when send > 0] → only created when gain > 0.
- [Wider Mix panel] → 520px min width, scrollable on small screens.
