# Design

## Context

Chain was a plain text input; only MIDI input and mouse/touch grid; master connected
directly to destination; no CI security/deps tooling. See proposal.md.

## Decisions

- Chain chips: `renderChainChips` rebuilds buttons from `chain`; input handler renders on
  typing, change handler does not re-render (so blur on clicking a chip does not replace
  the button before click); chip click records history, slices chain, syncs input/persist.
- Duplicate slot: Session button copies active slot pattern/steps/BPM into next slot and
  calls `switchSlotState(next, false)` after `recordHistory`.
- Keyboard pads: `drumVoiceForKeyboardKey` maps Digit1–8 to VOICES; keydown handler checks
  input/modifier guard already present, previews or calls `recordDrumHit` with brush.
- Master limiter: `connectMasterLimiter(ctx, master)` in `synth-bus.ts` (threshold -6,
  knee 6, ratio 12, attack 3 ms, release 150 ms), used by live ensureAudio and render.
- Offline pill: fixed element shown/hidden by online/offline events.
- Repo: `.github/workflows/codeql.yml`, `.github/dependabot.yml`, PR dist artifact in
  CI, CONTRIBUTING.md, issue/PR templates.

## Risks / Trade-offs

- [Limiter changes WAV levels] → expected; tests assert structure and behavior, not exact
  samples.
- [Keyboard digits conflict with browser shortcuts] → skipped when focused in form
  controls; Digit1–8 are not browser-reserved.
