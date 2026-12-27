# visual-regression-mobile-light Specification

## Purpose

Protect the mobile compact grid and light-theme slot bar from unintended visual regressions with screenshot baselines.

## Requirements

### Requirement: Mobile and light visual baselines

Playwright SHALL compare `.grid.compact` at 390×844 and `.slot-row` in light theme against
committed snapshots with pixel-ratio tolerance.

#### Scenario: Visual suite passes

- **WHEN** visual regression tests run
- **THEN** both snapshots match within tolerance
