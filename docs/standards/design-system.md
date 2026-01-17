# Design System Standard (Galactic Mushroom)

This document defines the exact design tokens and UI rules for the “Galactic Mushroom” aesthetic referenced by the constitution (Article VIII).

## Colors (tokens)

- **Primary Green**: `#2F4F4F` (Vegetal / Deep Green)
- **Secondary Green**: `#4A7C59` (Medium Green)
- **Accent Lavender**: `#DCD6F7` (Soft Purple)
- **Background Cream**: `#FDFCF8` (Soft Warm White)

Guidelines:
- **Primary**: Use for main CTAs and Headers.
- **Accent**: Use for active states, highlights, and "glow" effects.
- **Backgrounds**: Use `surface-0` (Cream) for pages and `surface-1` (White) for cards to create depth.

## Typography

- **Headings**: Serif or Rounded Sans (e.g., Merriweather, Outfit).
- **Body**: Clean Sans (Inter).

Guidelines:
- Text should be `text-0` (Dark Grey) for readability, avoiding harsh pure black.
- Use `text-1` for secondary information.

## Interaction / Soft UI

Guidelines:
- **Rounded Corners**: Use `rounded-xl` (16px) or `rounded-2xl` for cards; `rounded-full` for small buttons/pills.
- **Shadows**: Use soft, diffused shadows (`shadow-sm`, `shadow-md`) rather than sharp borders.
- **Glassmorphism**: Use translucent backgrounds (`bg-white/80` + `backdrop-blur`) for sticky elements like headers or cart drawers.

Token suggestions:
- Glow color: Lavender-tinted (`rgba(220, 214, 247, 0.5)`)
- Focus rings: Subtle Green ring.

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


