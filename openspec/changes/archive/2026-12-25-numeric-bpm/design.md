# Design

## Context

`bpmInput` slider, `bpmReadout`, Tap handler (`applyTempoFromTap`) and `persist()` already
centralize tempo. See proposal.md.

## Decisions

Add `bpmNumber` (`type=number`, min 40, max 240, step 1, `aria-label="Numeric tempo in BPM"`,
class `bpm-number`) to the tempo group. Replace scattered tempo updates with
`setBpm(value)`: clamp/round, write slider, numeric field, readout, scheduler BPM and
persist. Slider `input` and Tap call `setBpm`. Numeric `input` calls `setBpm` only for
integers within 40–240; `change` clamps any finite value or restores the current BPM when
empty. Styled as a compact dark field matching selects.

## Risks / Trade-offs

- [Intermediate typing like "1" would clamp to 40 and fight the user] → `input` ignores
  out-of-range values; clamping happens on `change`.
