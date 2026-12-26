# Design

## Context

Synth lines have waveform/cutoff/resonance/attack/decay/level/transpose/octave/arp;
synth bus has echo delay; render builds offline graph. See proposal.md.

## Decisions

- Model: `SynthLine.vibratoDepth`, `vibratoRate`, `filterEnv`; `SavedSession.reverbMix`,
  `reverbSize`; storage v10 and share keys `vd/vr/fe`, `rm/rs` with defaults/clamps.
- Voice: `SynthParams` carries modulation; `triggerSynth` schedules filter cutoff peak
  and exponential ramp when `filterEnv > 0`, and creates a sine LFO -> gain (depth*35
  cents) -> osc.detune when `vibratoDepth > 0`. `createReverbImpulse(ctx, seconds)`
  generates stereo decaying noise.
- Audio graph: live `AudioState` adds `ConvolverNode` + wet gain on the synth bus;
  `updateEchoAudio` updates wet gain and regenerates the impulse when size changes.
  Offline `buildSynthBus` adds convolver + wet when `reverbMix > 0`.
- UI: new `Mod` panel (Vibrato, Rate, Filter env) and FX panel additions (Reverb, Size)
  using `addSynthRange` (undo per gesture); `syncSynthControls`/`syncEchoControls` update
  values on line/slot/session changes.
- Demo songs set reverb on all songs and vibrato/filter envelope on selected lines;
  examples regenerated to v10.

## Risks / Trade-offs

- [Reverb impulse regeneration on size slider] → regenerated only when size changes;
  buffer length up to 4 s at 44.1 kHz stereo (~1.4 MB), acceptable.
- [Extra LFO nodes per note] → only created when vibrato depth > 0.
