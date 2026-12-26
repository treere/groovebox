# Design

## Context

Synth notes connect directly to master in live scheduler, preview and offline render;
drums also connect to master. See proposal.md.

## Decisions

- State: `echoMix` 0..1 (default 0), `echoFeedback` 0..0.8 (default 0.35), `echoSteps`
  1|2|3|4 (default 3); stored in SavedSession (v8), snapshot/restore, share compact keys
  `e`, `f`, `et`; parse defaults for missing/invalid old data.
- Audio graph helper for a context: `synthBus -> master` (dry); `synthBus -> delay`;
  `delay -> wetGain(mix) -> master`; `delay -> feedbackGain(feedback) -> delay`. Delay
  max 2 s; `delayTime = echoSteps * stepDuration(bpm)` updated when tempo/echo controls
  change (live: cancel + setValueAtTime at currentTime; offline: static at render).
  Drums continue to connect to master directly. Synth call sites (scheduler callback,
  previewSynth, renderSessionWav) use synthBus as output.
- `RenderOptions` gains `echoMix`, `echoFeedback`, `echoSteps`; when mix > 0 build the
  delay feedback graph around a synthBus in the OfflineAudioContext, else synthBus
  connects straight to master.
- UI: third `.param-panel` titled `FX` in synth settings with Echo mix slider (0–100%,
  readout `%`), Feedback slider (0–80%), Time select (`1/16`, `1/8`, `3/16`, `1/4`).
  Sync function updates controls on init/slot/session restore; input handlers set state,
  call `updateEchoAudio()` and persist.
- README documents FX panel and defaults.

## Risks / Trade-offs

- [Another synth panel makes section taller] → single FX row with three compact controls;
  collapsible layout unchanged.
- [Changing tempo mid-delay] → reset delayTime to new stepMultiple; existing tails may
  pitch/echo at transitional time, acceptable.
- [Feedback runaway] → feedback clamped to 0.8.
