# Spec Delta

## ADDED Requirements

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
