# Design

## Context

Auto reload on controllerchange; recording downloaded only. See proposal.md.

## Decisions

- Toast role=status, CSS bottom-center; hasController guard remains.
- Main tracks recordingUrl, revokes previous URL, sets hidden audio + button; button toggles
  play/pause text.
- Existing SW/offline and recording download e2e pass.

## Risks / Trade-offs

- [User ignores toast] → update applies on next manual reload; safe.
- [Recording lost on reload] → still downloaded; IndexedDB persistence deferred.
