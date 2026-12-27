# Design

## Context

Inline layout functions coupled to drumGrid/compactGrid globals. See proposal.md.

## Decisions

- Module accepts `{steps, compact, isDrum}`; main builds options via `gridLayoutOptions`.
- Unit tests stub classList/style to avoid adding a DOM test environment.
- E2E visual/mobile tests cover header rendering.

## Risks / Trade-offs

- [Header DOM untested in unit] → covered by e2e visual snapshots.
