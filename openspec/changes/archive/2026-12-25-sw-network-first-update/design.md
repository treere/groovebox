# Design

## Context

SW v3 cache-first navigate kept old `app.html`/CSS/JS indefinitely; sw.js content never
changed, so browsers never installed a new worker. See proposal.md.

## Decisions

- `CACHE = 'groovebox-v4'`; navigate handler tries `fetch(event.request)`, puts fresh HTML
  into cache under `./app.html`/`./index.html`, falls back to `cache.match` on failure.
- Main/landing track `hadController` before register; on `controllerchange` with
  `hadController`, reload once (guarded by `reloading`).
- E2E offline test verifies cached fallback still works.

## Risks / Trade-offs

- [Reload during active session after deploy] → only when a new SW activates; acceptable
  to pick up new build.
- [Offline navigation] → cached HTML fallback preserved.
