# Proposal

## Why

After the UX clarity pass, visual review found misaligned toolbar controls (Tempo vs
Swing/Volume), an unlabeled Song mode menu and a clipped Probability label.

## What Changes

- Top-align toolbar groups/controls so Tempo, Swing and Volume labels share a baseline.
- Wrap the Song mode menu in a labeled control (Arrangement).
- Reduce letter-spacing on performance-panel labels so Probability fits.
- Add an e2e check that no control label is clipped and Tempo/Swing align.

## Capabilities

### New Capabilities

- `visual-polish-fixes`: toolbar alignment, labeled arrangement menu, unclipped labels.

### Modified Capabilities

None.

## Impact

`src/main.ts`, `src/style.css`, `tests/e2e/app.spec.ts`, CHANGELOG. Out of scope: other
layout changes.
