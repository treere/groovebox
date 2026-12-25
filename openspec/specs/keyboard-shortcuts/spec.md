# keyboard-shortcuts Specification

## Purpose

Keyboard control of the transport so play and stop are available without reaching for
the Play button on desktop.

## Requirements

### Requirement: Space toggles playback

Pressing Space SHALL toggle playback — starting it when stopped and stopping it when
playing — and SHALL NOT scroll the page. The shortcut SHALL apply anywhere in the page
except inside form fields or editable elements, and SHALL NOT activate the focused
button instead.

#### Scenario: Start with Space

- **WHEN** playback is stopped and the user presses Space outside a form field
- **THEN** playback starts, the Play button shows Stop and the audio context is unlocked
  like a Play click

#### Scenario: Stop with Space

- **WHEN** playback is playing and the user presses Space outside a form field
- **THEN** playback stops and the playhead highlight is cleared

#### Scenario: Form fields keep Space

- **WHEN** focus is in a range input, select, textarea or editable element and the user
  presses Space
- **THEN** the transport does not change and the element keeps its native behaviour

#### Scenario: Focused button is not activated

- **WHEN** a step cell or another button has focus and the user presses Space
- **THEN** the transport toggles and that button is not clicked

#### Scenario: Held key does not retrigger

- **WHEN** the user holds Space so key repeat events fire
- **THEN** playback toggles only once for that press

### Requirement: Undo and redo shortcuts

The app SHALL handle `Ctrl+Z` / `Cmd+Z` as Undo and `Ctrl+Shift+Z` / `Cmd+Shift+Z` or
`Ctrl+Y` as Redo, outside form fields and editable elements, which keep their native
behaviour.

#### Scenario: Undo with keyboard

- **WHEN** the user presses Ctrl+Z (or Cmd+Z) outside a form field after an edit
- **THEN** the last recorded edit is undone and the page does not trigger browser or
  field undo

#### Scenario: Redo with keyboard

- **WHEN** the user presses Ctrl+Shift+Z (or Cmd+Shift+Z) or Ctrl+Y after an undo
- **THEN** the undone edit is reapplied

#### Scenario: Form fields keep native undo

- **WHEN** focus is in a text-like input, select, textarea or editable element and the
  user presses Ctrl+Z or Cmd+Z
- **THEN** the app's history does not change
