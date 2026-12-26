# Design

## Context

main.ts contained audio graph construction, MIDI-free input, keyboard grid handlers and
param panel helper; live synth bus duplicated render's echo/reverb graph. See proposal.md.

## Decisions

- `midi-input.ts`: pure mapping helpers `drumVoiceForMidiNote`, `synthPitchForMidiNote`,
  `velocityLevelForMidi`; unit-tested.
- `main.ts`: MIDI/Rec buttons in transport; `requestMIDIAccess` if available; attaches
  `onmidimessage` to all inputs, refreshes on state change; handler previews when idle or
  records via `setDrumCell`/`setSynthCell` at `scheduler.playheadStep(now) % steps` with
  `recordHistory`; stop disarms record.
- `grid-nav.ts`: pure `nextDrumFocus`/`nextSynthFocus` used by keyboard handlers.
- `ui.ts`: `makeParamPanel` moved out of main.
- `synth-bus.ts`: `createSynthBus(ctx, master, options)` builds synthBus, echo delay/wet/
  feedback and reverb convolver/wet with defaults and connects them; render and live
  ensureAudio both use it; `updateEchoAudio` still updates live nodes on control changes.
- CSS adds active styles for Rec/MIDI buttons; README notes mapping and modules.

## Risks / Trade-offs

- [Web MIDI support] → feature-gated with graceful button title when unsupported/denied.
- [Quantization timing] → uses scheduler playhead at message arrival; step modulo current
  steps so chain/slot changes stay valid.
