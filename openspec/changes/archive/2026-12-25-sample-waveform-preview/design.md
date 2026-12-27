# Design

## Context

Trim sliders only; sampleBuffers map holds decoded AudioBuffers. See proposal.md.

## Decisions

- 520×88 canvas scaled by CSS width 100%; drawSampleWave(sample, buffer) peaks 130 bars,
  trim fill, center line; called from syncSamplesControls and both trim input handlers.
- Placeholder message when absent; CSS bordered rounded canvas.
- Existing sample upload/trim e2e passes.

## Risks / Trade-offs

- [Large sample draw cost] → 130 bars sampling every 4th frame; cheap on input events.
