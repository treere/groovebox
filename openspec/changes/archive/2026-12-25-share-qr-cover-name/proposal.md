# Proposal

## Why

The QR modal only showed a bare code and character count; a session name and tiny cover
make shared codes recognizable and nicer to show.

## What Changes

- Add persisted Session name input in Session menu (`groovebox/session-name`).
- QR modal shows a gradient cover with session name and BPM/steps/chain above the QR.
- Add e2e test.

## Capabilities

### New Capabilities

- `share-qr-cover-name`: session name and cover in QR modal.

### Modified Capabilities

None.

## Impact

`src/main.ts`, `src/style.css`, tests, CHANGELOG. Out of scope: PNG download of cover, name
embedded in URL/player.
