# Design

## Context

`SynthLine.noteLength` and gate support existed in pattern/voices/UI but storage/share
validation was incomplete and chord did not exist. See proposal.md.

## Decisions

- `pattern.ts`: `SynthChord`, `CHORD_TYPES`, default off; clone/resize/duplicate copy chord.
- `storage.ts`: v20; parse/validate chord and noteLength rows; `parseNoteLengthRow`.
- `share.ts`: encode chord `chd` and noteLength `ln` when non-default; decode defaults.
- `synth-playback.ts`: expand chord intervals; `noteGateSeconds` passes gate to triggerSynth.
- `main.ts`: Shape Chord select; sync with current line; examples regenerated.
- Tests: e2e chord/note-length persistence; examples v20 sync.

## Risks / Trade-offs

- [Storage version bump] → v20 supported; examples updated.
- [Chord + arp] → chord notes feed arp ordering naturally.
