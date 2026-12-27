# landing-header-alignment Specification

## Purpose

Keep the landing header visually aligned on desktop and fully inside a phone viewport while reducing hero CTA clutter.

## Requirements

### Requirement: Aligned responsive landing header

Landing nav links and Theme button SHALL be vertically centered within 2 px and the header
SHALL not overflow horizontally at 390 px; nav wraps with 40 px tap targets on ≤560 px.

#### Scenario: Mobile header

- **WHEN** the landing loads at 390×844
- **THEN** overflow is 0 and all nav item centers differ by ≤2 px

### Requirement: Simplified hero CTA row

The hero SHALL show two CTAs (Open Groovebox, Play demo) with example links on a spaced
line below; individual example names SHALL not wrap mid-word.

#### Scenario: Mobile hero links

- **WHEN** the landing loads at 390 px
- **THEN** only two CTA buttons appear and example links keep whole names
