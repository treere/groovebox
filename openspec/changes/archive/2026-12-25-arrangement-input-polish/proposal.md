# Proposal

## Why

Chain editing required typing, slots could not be copied, drums lacked computer-keyboard
pads, the master bus had no limiter and going offline was invisible. The repo also needed
PR CI, security scanning, dependency updates and contribution docs.

## What Changes

- Clickable chain chips under the Chain input (click removes a step, undoable).
- Duplicate slot action copies the active slot (pattern, steps, BPM) to the next slot.
- Computer keyboard pads `1`–`8` trigger drums with the current velocity brush and record
  when Rec + playback are armed.
- Master limiter (DynamicsCompressor) on live and offline output; offline indicator pill.
- CI hardening: CodeQL, Dependabot, PR dist artifact, CONTRIBUTING, issue/PR templates.

## Capabilities

### New Capabilities

- `arrangement-input-polish`: chain chips, duplicate slot, keyboard pads, master limiter
  and offline indicator.

### Modified Capabilities

None.

## Impact

`src/main.ts`, `src/midi-input.ts`, `src/synth-bus.ts`, `src/render.ts`, `src/style.css`,
tests, `.github/`, `CONTRIBUTING.md`, README, CHANGELOG. Out of scope: branch protection
(requires repo admin), per-line delay, MIDI clock/out/learn, drum pan/sends.
