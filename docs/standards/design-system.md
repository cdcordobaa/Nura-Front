# Design System Standard (Galactic Mushroom)

This document defines the exact design tokens and UI rules for the “Galactic Mushroom” aesthetic referenced by the constitution (Article VIII).

## Colors (tokens)

- **Primary purple**: `#2d1b4e`
- **Primary cyan**: `#4ecdc4`

Guidelines:
- Category colors are **accents only** (borders, small chips, icons). Do **not** use category colors as page backgrounds.
- Prefer dark surfaces with luminous accents; keep text contrast accessible.

## Typography

- **Headings**: Space Grotesk
- **Body**: Inter

Guidelines:
- Headings should feel “sci‑fi organic” (tight, geometric) but remain readable on 375px screens.
- Body copy prioritizes clarity and scanning.

## Interaction / Glow

Guidelines:
- Interactive elements (buttons, cards, selectable tiles) should have a subtle bioluminescent glow on hover/press/focus.
- Focus states must be visible on mobile and keyboard navigation.

Token suggestions (implementation may vary, must be consistent across the app):
- Glow color: cyan-tinted (derived from `#4ecdc4`)
- Use layered shadows rather than heavy blurs to preserve performance.

## Layout & Mobile

- Target baseline width: **375px**
- Use spacing and hit targets appropriate for touch (44px minimum tap targets).

## Imagery

- Product images should be WebP when possible, with lazy loading for non-critical images.
- Prefer consistent aspect ratios per component (e.g., square thumbnails in lists).

## Design Review Gate

Before shipping new UI:
- Verify tokens match exact hex values above
- Verify typography matches the font standard
- Verify category colors are accents only
- Verify interactive states include glow + accessible focus


