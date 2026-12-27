# sample-waveform-preview Specification

## Purpose

Show imported sample waveform and the trimmed region so trim sliders have visual context.

## Requirements

### Requirement: Waveform preview canvas

Samples panel SHALL include a canvas preview drawing channel-0 peaks, highlighting
[start,end], and showing placeholder text when no sample/buffer is loaded; it SHALL redraw
on sample selection, trim input and upload.

#### Scenario: Upload shows waveform

- **WHEN** a sample is uploaded
- **THEN** preview canvas draws peaks and trim highlight; existing upload/trim e2e passes
