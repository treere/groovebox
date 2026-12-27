# demo-genres-expansion Specification

## Purpose

Provide one polished demo song for each major genre, exercising chords, tempo-synced LFO, syncopated percussion and new example JSON files.

## Requirements

### Requirement: One demo per genre

DEMO_SONGS SHALL contain unique ids including deep-house-sunrise, jungle-runner,
dubstep-wobble, afrobeat-sunrise and reggaeton-fuego; each SHALL build a valid session
with non-default drum sound/filter/pan and matching examples JSON.

#### Scenario: New genres build and load

- **WHEN** demo songs are built/validated
- **THEN** all sessions parse, example JSON equals build output and landing quick links
  point to each id
