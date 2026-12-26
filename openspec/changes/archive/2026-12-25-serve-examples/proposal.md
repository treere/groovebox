# Proposal

## Why

Example session JSON files lived at repo root and returned 404 on GitHub Pages; only the
built-in demo songs were reachable from the Examples dropdown.

## What Changes

- Move `examples/*.json` to `public/examples/` so the frontend serves them at
  `./examples/<name>.json`.
- Document live URLs in README and add an e2e check for all four files.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `demo-songs`: add requirement that example JSON sessions are served by the frontend.

## Impact

`public/examples/`, README, CHANGELOG, tests/e2e. Out of scope: in-app JSON download links.
