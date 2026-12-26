# Design

## Context

`triggerSynth` had vibrato/filter envelope; `createSynthBus` had echo/reverb only. See
proposal.md.

## Decisions

- Model: `SynthLine.lfoTarget/lfoRate/lfoDepth`; session `chorusMix/Rate/Depth`,
  `phaserMix/Rate/Depth`; storage v19 validates/clamps; share keys `lft/lfr/lfd` and
  `cm/cr/cd/pm/pr/pd`; clone/resize/duplicate copy.
- Voices: `SynthParams` carries LFO; `triggerSynth` creates sine LFO + gain connected to
  `filter.frequency` (cutoff) or `gain.gain` (level), started/stopped with the note.
- Synth bus: chorus = dry + modulated delay (base 20 ms, depth × 8 ms) with wet gain mix;
  phaser = dry + 4 allpass filters (base 800 + i×350 Hz, LFO depth × 700 Hz) with wet gain
  mix; chain synthBus → chorus → phaser → master and reverbInput; returns nodes for live
  updates in `updateEchoAudio`.
- Render passes chorus/phaser options to `createSynthBus`; main stores nodes in AudioState
  and updates them on control changes.
- UI: Mod panel adds LFO target/rate/depth; FX panel adds Chorus/Phaser mix/rate/depth;
  sync functions update controls; e2e checks persistence.

## Risks / Trade-offs

- [More nodes per synth note when LFO active] → only created when target != off and depth
  > 0.
- [FX chain always present] → mix 0 keeps wet gains at 0 (dry path only).
