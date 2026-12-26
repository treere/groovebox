# Design

## Context

MIDI input handled note-on only; visual tests asserted DOM only. See proposal.md.

## Decisions

- `midi-cc.ts`: `MidiCcTarget`, `DEFAULT_CC_MAP`, `ccTarget`, `ccValueToUnit`; unit-tested.
- Main: `midiCcMap`, `midiLearnArmed`, `midiLearnTarget`; Learn button in transport;
  `data-midi-target` on volume/cutoff/resonance inputs; capture pointerdown/input selects
  target while armed; `handleMidiMessage` dispatches status 0xB0 to `handleMidiCc`, which
  assigns mapping when learning or applies normalized value to volume/cutoff/resonance and
  updates UI/persist.
- Visual regression: Playwright `toHaveScreenshot('slot-row.png')` on `.slot-row` with
  `.slot-button { color: transparent }` injected to avoid font differences; threshold
  maxDiffPixelRatio 0.02; baseline committed.
- Dependabot: merged action bumps (checkout v7, cache v6, upload-artifact v7,
  configure-pages v6) and TypeScript; setup-node updated to v7 in workflows and conflicting
  Dependabot PR closed.

## Risks / Trade-offs

- [CC map not persisted] → in-memory defaults + learned map per session; can persist later.
- [Visual baseline environment drift] → transparent text reduces font dependence; 2%
  pixel ratio tolerance; update with `--update-snapshots` when intentional.
