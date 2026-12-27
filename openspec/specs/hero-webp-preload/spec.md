# hero-webp-preload Specification

## Purpose

Serve a much smaller mobile landing preview with preload hints to improve LCP, while keeping a PNG fallback and existing responsive behaviour.

## Requirements

### Requirement: WebP mobile preview

At ≤560 px `<picture>` SHALL prefer `demo-mobile.webp` with `demo-mobile.png` fallback;
head SHALL preload desktop GIF and mobile WebP by media query; hero img SHALL be eager,
high fetch priority.

#### Scenario: Phone chooses WebP

- **WHEN** the landing loads at 390×844
- **THEN** the hero img currentSrc matches `demo-mobile.webp`
