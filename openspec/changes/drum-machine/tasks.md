# Tasks

## 1. Scaffold

- [ ] 1.1 Create the Vite + TypeScript (strict) project with `package.json` scripts `dev`, `build`, `typecheck` (`tsc --noEmit`), `lint` (Biome) and `check` (= typecheck + lint + build), plus `biome.json` ignoring `openspec/`, `.agents/` and `.hermes/`; verify `npm run check` passes on the placeholder app
- [ ] 1.2 Configure `vite.config.ts` to accept `.trycloudflare.com` hosts and add `.gitignore`; verify `npm run dev` serves the page through a cloudflared quick tunnel and `npm run check` passes

## 2. Pattern state and presets

- [ ] 2.1 Implement `src/pattern.ts` with the `Pattern` type (six voices × 16 steps), `toggleStep`, `loadPreset` and at least two preset patterns; verify `npm run check` passes and both presets contain 16 steps per voice
- [ ] 2.2 Build the DOM grid from the pattern with row labels, step buttons carrying `aria-pressed` and an active class, and click handlers that toggle only the clicked cell; check: `npm run check` passes, manual test shows independent toggling per row

## 3. Synthesized voices

- [ ] 3.1 Implement `src/voices.ts` with `triggerVoice(ctx, destination, voice, time)` covering kick, snare, clap, closed hat, open hat and tom using the recipes in design.md, sharing one white-noise buffer and a master gain node; check: `npm run check` passes
- [ ] 3.2 Add a temporary trigger on each row label to audition its voice; check: manual test confirms all six sounds are distinct and click-free, then remove the temporary trigger and re-run `npm run check`

## 4. Scheduler and transport

- [ ] 4.1 Implement the pure timing helpers (`stepDuration(bpm)`, `stepTime(...)` with swing) and the lookahead scheduler in `src/scheduler.ts` that schedules active steps up to 100 ms ahead on the audio clock, with start/stop and a queue for the playhead; check: `npm run check` passes
- [ ] 4.2 Add a `requestAnimationFrame` playhead loop that highlights the column currently sounding and clears it on stop; check: `npm run check` passes, manual test shows the highlight advancing in time with the beat and gone after Stop

## 5. Controls and audio unlock

- [ ] 5.1 Add Play/Stop, BPM control (40–240, default 120), swing control (0–100, default 0) and preset buttons to the header; create or resume the `AudioContext` inside the Play click handler; check: `npm run check` passes
- [ ] 5.2 Manual audio check on desktop: with a preset loaded, verify Play starts audio on first click, tempo changes alter spacing, swing delays odd steps, toggling steps while playing applies from the next pass, and Stop halts sound and highlight

## 6. Mobile polish and verification

- [ ] 6.1 Make the grid and controls usable on a phone (cells at least 32 px, horizontal scroll if needed, touch-friendly buttons) and style the app; check: `npm run check` passes and the phone layout has no clipped controls via the tunnel
- [ ] 6.2 Final manual checklist on the phone: load a preset, press Play (audio unlocks on the first tap), toggle steps while playing, change tempo and swing, press Stop; verify all behaviours from the `drum-sequencer` spec are observable

## Workflow follow-up

- Sync the delta specs into `openspec/specs/` and archive the change after the user's verdict.
