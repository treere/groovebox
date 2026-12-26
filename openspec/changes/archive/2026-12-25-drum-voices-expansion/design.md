# Design

## Context

Voices are centralized in `VOICES`/`VOICE_LABELS` (`pattern.ts`) and triggered in
`triggerVoice` (`voices.ts`); storage validates each drum row; share compacts rows to bits.
See proposal.md.

## Decisions

**Voices.** Append `rim` and `cowbell` to `VOICES`, labels `Rim` / `Cowbell`, empty rows in
`emptyDrums`, and rows for every preset (`Record<Voice, string>` keeps them mandatory).

**Recipes.** Rim: triangle oscillator 820 Hz with 0.045 s decay plus highpass (2500 Hz)
noise burst (0.35 gain, 0.03 s decay). Cowbell: two square oscillators (540 Hz and 800 Hz)
into a bandpass (1000 Hz, Q 1.2) with a 0.16 s gain decay.

**Presets.** Trap: kick on 0/6/10, snare 4/12, closed hat 8ths with a 16th on step 16;
Techno: four-on-floor kick, clap 4/12, closed hats 8ths, open hat offbeats (steps 2/6/10/14).
Both presets include empty rim/cowbell rows.

**Storage.** `STORAGE_VERSION = 5`, supported 1–5. `parseSession` accepts a missing voice
row as all-false (covers v1–v4) and requires a valid boolean array when present. Saves
write v5 with all eight rows. Share encode adds the two rows; decode defaults missing rows
to false and validates through `parseSession` (raw version 5).

## Risks / Trade-offs

- [Grid grows by two rows] → still compact 34 px cells and sticky labels; scrolling behaves
  as before.
- [New voice synthesis clipping] → peaks 0.35–0.5 through the 0.8 master gain.
