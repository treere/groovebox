# Spec Delta

## MODIFIED Requirements

### Requirement: Audio unlocked by user gesture

The app SHALL NOT attempt to produce sound before a user gesture; the first click or tap
on a playback control or on a preview trigger (step cell activation, row label) SHALL
create or resume the audio context.

#### Scenario: First Play starts audio

- **WHEN** the user presses Play for the first time
- **THEN** the audio context is running and the first step sounds without a reload

#### Scenario: First preview starts audio

- **WHEN** the user clicks an inactive step or a row label before ever pressing Play
- **THEN** the audio context is created and running and the preview sound is heard
  without a reload
