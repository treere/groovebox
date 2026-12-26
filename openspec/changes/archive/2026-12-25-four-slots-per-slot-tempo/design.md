# Design

## Context

State kept active `pattern` + `otherPattern`, global steps/BPM, chain A/B; storage v10
stored pattern/otherPattern; render/midi assumed one loop length. See proposal.md.

## Decisions

- Model: `SLOT_IDS = ['a','b','c','d']`, `normalizeChain` accepts A–D. SavedSession adds
  `slots`, `slotSteps`, `slotBpm`; storage v11 parses them and migrates v10 by mapping
  pattern/otherPattern to A/B and empty C/D with global steps/BPM. Share encodes `sl`
  map of `{p,s,b}` and decodes legacy payloads into A/B.
- Main: `slotPatterns`, `slotSteps`, `slotBpm` maps; active `pattern`/`steps`/BPM inputs
  mirror the active slot. `switchSlotState` saves current slot, loads target, updates
  tempo controls, scheduler (`setSteps`/`setBpm` for user switch, `setLoopConfig` for
  chain), echo/reverb and UI; undo snapshots include all slots/steps/BPM. `currentSession`
  builds the canonical session with cloned slots.
- Scheduler: `setLoopConfig(steps,bpm)` updates loop length/tempo without clearing the
  queue so chain playback can change slot settings at step 0.
- Render/MIDI: chain slots parsed A–D; each loop uses its slot's steps/BPM and accumulates
  offsets; MIDI emits tempo meta at each loop start; stems filter all slots.
- UI: slot buttons A–D; chain placeholder `A B C D`; per-slot steps/BPM restored on switch.

## Risks / Trade-offs

- [Chain changes steps/BPM mid-playback] → scheduler updates at step 0; UI reflects the
  playing slot; edits still apply to visible slot.
- [Share link size with 4 slots] → compact pattern encoding; acceptable.
