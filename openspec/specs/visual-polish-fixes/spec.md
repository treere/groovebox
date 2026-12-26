# visual-polish-fixes Specification

## Purpose

Keep toolbar controls aligned and labels fully visible.

## Requirements

### Requirement: Aligned toolbar labels

Tempo, Swing and Volume control labels SHALL share the same top offset (within 2 px) and
no `.control-label` SHALL have scrollWidth greater than clientWidth.

#### Scenario: Toolbar metrics

- **WHEN** the studio loads
- **THEN** Tempo and Swing labels align and no control label is clipped

### Requirement: Labeled arrangement menu

The Song mode menu SHALL sit inside a control labeled Arrangement.

#### Scenario: Arrangement label visible

- **WHEN** the studio loads
- **THEN** an Arrangement label is visible above the Song mode menu
