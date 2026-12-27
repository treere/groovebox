# Changelog

## 0.1.0

- Synthesized drum machine (8 voices) with 8/16/32-step grid, tempo, swing, tap tempo,
  presets, randomizer, clear, drag paint and undo/redo.
- Multi-line melodic synth with waveform, cutoff, resonance, attack/decay, level,
  transpose, octave, arpeggiator, sound presets, mute/solo and tempo-synced echo.
- Pattern slots A/B with song chain playback and chain-aware WAV/MIDI export.
- Per-step velocity brush (Normal, Accent, Ghost) for drums and synth.
- Per-step synth note length (½, 1, 2, 4 steps) with gate/sustain in playback and export, Performance panel selector, sustained-cell badges, storage v20 and share links.
- Per-voice drum mix (mute, solo, volume) and ZIP stems export.
- Synth modulation (vibrato depth/rate, filter envelope) and convolution reverb.
- Web MIDI input with live record into the active pattern; shared synth bus/audio modules.
- Keyboard drum pads (1–8), chain chips, duplicate slot, master limiter, offline pill; CI hardening (PR CI, CodeQL, Dependabot, PR dist artifact), CONTRIBUTING and issue/PR templates.
- Per-line delay send and per-voice drum pan (storage v12).
- Coverage thresholds in CI, MIDI clock output (start/clock/stop), release workflow on tags, README demo GIF.
- MIDI CC learn (volume/cutoff/resonance), visual regression baseline, Dependabot updates merged.
- Mobile polish: sticky compact transport, larger touch targets, grid swipe hints, compact toolbar.
- Drum sound shaping (tune/decay/tone per voice, 808/909/Lo-fi kits) and per-line synth filter type (storage v13).
- Example JSON sessions moved to `public/examples/` and served by the frontend.
- Demo songs updated to showcase drum kits/shaping, filter types, per-line delay sends and drum pan/mix.
- Demo songs with direct `#song=<id>` links and importable JSON examples.
- WAV export (1x/2x/4x), MIDI export, stems ZIP, share links, JSON import/export,
  autosave (storage v19).
- Sectioned responsive UI, keyboard grid navigation, touch long-press painting.
- Installable PWA with offline service worker.
- Vitest unit tests and Playwright e2e tests wired into GitHub Actions Pages deploy.
