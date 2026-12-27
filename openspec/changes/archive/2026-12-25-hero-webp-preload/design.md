# Design

## Context

185 KB PNG mobile preview, no preload. Audio already uses cached noise buffers and sample
maps. See proposal.md.

## Decisions

- ffmpeg converts PNG to WebP (42 KB); picture order webp→png→gif.
- `<link rel=preload>` for `demo.gif` (min-width 561) and `demo-mobile.webp` (max-width 560,
  type image/webp); `fetchpriority=high`.
- E2E verifies currentSrc regex webp|png.

## Risks / Trade-offs

- [Older browsers without WebP] → PNG source fallback retained.
- [Preload unused media] → media conditions avoid double download.
