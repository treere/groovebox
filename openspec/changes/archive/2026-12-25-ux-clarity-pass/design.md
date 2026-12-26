# Design

## Context

Dogfood findings: ambiguous labels, no legend, LFO controls active when Off, 36 px mobile
cells, QR too long for Trap Night (4689 chars). See proposal.md.

## Decisions

- Labels/tooltips in `main.ts`; accent labels in `recording.ts`; grid legend appended to
  drum section; CSS `.grid-legend`/`.legend-dot`.
- `updateLfoControls()` disables rate/depth when target Off, called on change and in
  `syncSynthControls`; CSS disabled opacity.
- Mobile CSS: shell padding 8 px, compact gap 2 px, compact cells 44 px, controls/buttons
  44 px min-height.
- Landing hero adds direct `#song=` links.
- Share: `encodeSession` builds `encodedSlots` first and omits `p` when active slot is
  present; `decodeSession` falls back to `sl[activeSlot].p`; Trap Night URL drops from
  4689 to ~2496 chars, fitting QR L capacity.
- Tests: e2e QR on Trap Night + LFO disabled + legend; existing mobile test.

## Risks / Trade-offs

- [44 px cells on 390 px] → 8 columns with 2 px gap and 8 px shell padding fit; verified no
  overflow.
- [Older share links] → decode still accepts `p` and legacy `d/l`.
