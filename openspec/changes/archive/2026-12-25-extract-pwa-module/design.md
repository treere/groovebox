# Design

## Context

Inline PWA code at file end. See proposal.md.

## Decisions

- Module imports import.meta.env.PROD; main calls setupOfflinePill() and
  registerServiceWorker().
- Existing manifest/service worker/offline e2e tests pass.

## Risks / Trade-offs

- [Update behavior] → same controllerchange/updatefound logic retained.
