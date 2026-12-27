# control-icons Specification

## Purpose

Make header controls faster to recognize with small glyphs while preserving existing labels, layout and accessibility.

## Requirements

### Requirement: Header glyphs

Undo/Redo, Click, Rec, MIDI, Theme, Fill and Simple buttons SHALL show small prefix glyphs
via CSS pseudo-elements without changing text labels.

#### Scenario: Mobile header still fits

- **WHEN** the studio loads at 390×844
- **THEN** header height remains within sticky limit and axe has no serious violations
