# Proposal

## Why

The service worker served cached `app.html` cache-first and its cache name never changed,
so phones kept loading an old build (old CSS/JS) even after a new deploy — e.g. the grid
glow fix was live but not visible on a phone.

## What Changes

- Bump cache to `groovebox-v4`; make navigation requests network-first with cached HTML
  fallback for offline.
- Auto-reload tabs when a service worker update takes control (only if a controller
  already existed, avoiding first-visit reloads).

## Capabilities

### New Capabilities

- `sw-network-first-update`: fresh navigation and automatic SW update reload.

### Modified Capabilities

None.

## Impact

`public/sw.js`, `src/main.ts`, `src/landing.ts`, CHANGELOG. Out of scope: real-time push
updates while a tab is open.
