# bundle-budget Specification

## Purpose

Keep the shipped Groovebox bundle within gzip budgets and use the selection color consistently for step count controls.

## Requirements

### Requirement: Bundle gzip budget

CI SHALL run `npm run size` after build; total gzipped JS SHALL stay ≤100 KB and CSS
≤20 KB, failing otherwise.

#### Scenario: Size check passes

- **WHEN** `npm run size` runs after build
- **THEN** it reports JS/CSS gzip sizes and exits 0 within budget
