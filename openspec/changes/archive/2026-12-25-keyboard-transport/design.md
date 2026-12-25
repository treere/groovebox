# Design

## Context

The Play/Stop click handler currently holds the start/stop logic inline. Keyboard support
needs the same logic callable from a keydown listener; see proposal.md.

## Goals / Non-Goals

**Goals:**

- One code path for Play button and Space, preserving the user-gesture audio unlock.
- Conservative event filtering so text-like controls are never hijacked.

**Non-Goals:**

- No shortcut remapping or help overlay.

## Decisions

**Shared `togglePlayback()`.** Extract the click handler body into
`async function togglePlayback(): Promise<void>` and bind the Play button to
`void togglePlayback()`. The keydown listener calls the same function, so audio unlock
happens inside the keyboard event (a real user gesture) through the existing
`ensureAudio()` path.

**Keydown listener.** On `window`:
- accept `event.code === 'Space'` (or `event.key === ' '`);
- if `event.repeat`, `preventDefault()` and return (no repeated toggles);
- ignore when `event.target` is or is inside `input`, `select`, `textarea` or
  `[contenteditable="true"]`;
- otherwise `preventDefault()` (stops page scroll and the native Space activation of a
  focused button) and call `void togglePlayback()`.

**Discoverability.** Set `title="Play / Stop (Space)"` and
`aria-keyshortcuts="Space"` on the Play button; no extra visible chrome.

## Risks / Trade-offs

- [Hijacking Space on focused buttons] → intentional for transport consistency; form
  fields and editable targets stay native.
- [Key repeat toggling rapidly] → guarded by `event.repeat`.
