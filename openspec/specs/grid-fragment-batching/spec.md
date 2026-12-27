# grid-fragment-batching Specification

## Purpose

Reduce layout work during grid rebuilds by inserting all generated cells in a single DOM operation per grid while preserving order and behaviour.

## Requirements

### Requirement: Fragment-batched grid rebuild

`buildGrids` SHALL append drum and synth cells to DocumentFragments and attach each
fragment once; rendered order and all interactions SHALL remain unchanged.

#### Scenario: Grid renders identically

- **WHEN** the studio loads at desktop or mobile sizes
- **THEN** visual baselines and slot/synth interactions match previous behaviour
