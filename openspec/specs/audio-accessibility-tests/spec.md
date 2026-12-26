# audio-accessibility-tests Specification

## Purpose

Verify audio output at signal level, cover audio graph modules in unit coverage and keep
the UI free of serious accessibility violations.

## Requirements

### Requirement: Audio graph unit coverage

Unit tests SHALL exercise `triggerVoice`, `triggerSynth`, `triggerLineStep`,
`createSynthBus`, `connectMasterLimiter`, `createLineDelay`, `playSample`,
`createReverbImpulse` and synth presets using a fake AudioContext; coverage thresholds
SHALL be at least 75% statements/lines/functions and 60% branches across core and audio
modules.

#### Scenario: Coverage gate

- **WHEN** `npm run test:coverage` runs
- **THEN** audio modules are included and thresholds pass

### Requirement: WAV signal assertion

An e2e test SHALL export a WAV with Kick panned hard left and parse the RIFF stereo PCM to
assert non-silent left RMS and left RMS > 3× right RMS.

#### Scenario: Hard-left pan

- **WHEN** Kick pan is -100 and WAV is exported
- **THEN** left channel RMS is non-zero and dominates the right channel

### Requirement: Accessibility check

An axe-core e2e test SHALL assert no serious/critical violations on the landing page and
the studio; ARIA labels SHALL include visible button text and non-role containers SHALL
not carry aria-label.

#### Scenario: Axe scan passes

- **WHEN** axe scans `/` and `/app.html`
- **THEN** zero serious or critical violations are reported
