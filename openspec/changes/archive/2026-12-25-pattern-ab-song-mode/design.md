# Design

## Context

`Pattern` is stored once; snapshot/restore, persistence, share links and render all assume
one pattern. Scheduler restarts at step 0 each loop. See proposal.md.

## Decisions

- State: keep `pattern` (active) and add `otherPattern` (inactive slot), `activeSlot:
  'a'|'b'`, `chain: string`. Switching swaps the two objects; snapshot/restore and
  `applySession` include all of them. Storage/share version 8 stores `pattern` (active),
  `otherPattern`, `activeSlot`, `chain`; missing fields for older versions default to empty
  B/A/empty chain. `changeSteps` resizes both patterns.
- Chain normalization: uppercase, strip whitespace, keep only A/B, max 8 chars; invalid
  chars are dropped on input. Chain value is stored in the session.
- Playback: scheduler callback runs with global pattern; when `chain` is non-empty and
  `step === 0`, the callback advances a chain position (reset on Play start) and swaps to
  the target slot without recording undo before scheduling the step. The visible slot
  buttons/grid update to the playing slot.
- Render: `RenderOptions` adds `otherPattern`, `activeSlot`, `chain`; offline render loops
  `repeats × chain.length` loops, selecting the slot per loop. Without a chain it renders
  the active slot as before.
- UI: toolbar `Pattern` control with A/B buttons (`aria-label="Pattern slot A"` etc.) and a
  `Chain` text input (`aria-label="Song chain"`, placeholder `A B A`). Slot buttons active
  state reflects visible slot. README documents slots/chain and export semantics.

## Risks / Trade-offs

- [Swap during playback changes visible grid] → intended: shows what is playing; edits
  still apply to the visible slot.
- [Share links grow by second pattern] → still compact base64 JSON; acceptable.
