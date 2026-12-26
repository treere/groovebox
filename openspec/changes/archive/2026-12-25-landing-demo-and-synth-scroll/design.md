# Design

## Context

Landing had only links; synth scroll hint was text-only. See proposal.md.

## Decisions

- `landing-demo.ts`: Web Audio scheduler with 16th-note lookahead (25 ms interval), kick
  sine drop, noise snare/hat, saw bass through lowpass; master gain fade and context close
  on stop.
- `landing.ts`: button `#demo-play` toggles demo, aria-pressed and label; fallback message.
- `index.html`/`landing.css`: button in hero CTA row with pressed style.
- `main.ts`: add `synth-scroll` class; CSS mobile mask-image fade.
- Tests: e2e demo toggle (no page errors) and `.synth-scroll` visibility/class.

## Risks / Trade-offs

- [Audio scheduling in background tab] → interval lookahead; stop clears timer and closes
  context.
- [Mask hides last pixels] → 18 px fade; scroll hint remains.
