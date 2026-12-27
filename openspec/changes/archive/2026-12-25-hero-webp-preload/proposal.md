# Proposal

## Why

The mobile hero preview was a 185 KB PNG and images were not preloaded, delaying LCP on
the landing. Audio paths were audited: noise buffers are already cached per context via
WeakMap and decoded samples cached in a Map, so no further low-risk audio change was made.

## What Changes

- Add `demo-mobile.webp` (42 KB) first in `<picture>`, keep PNG fallback; preload desktop
  GIF and mobile WebP with media conditions; `fetchpriority="high"` on hero img; update
  e2e source matcher.

## Capabilities

### New Capabilities

- `hero-webp-preload`: responsive WebP hero preview and preload hints.

### Modified Capabilities

None.

## Impact

`public/demo-mobile.webp`, `index.html`, tests, CHANGELOG. Out of scope: AVIF and audio
node pooling.
