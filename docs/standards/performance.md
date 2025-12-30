# Performance Standard (Mobile-First)

This document defines the performance targets and tactics referenced by the constitution (Article IV).

## Targets (MVP)

- **Mobile Lighthouse**: ≥ 90
- **Mobile baseline**: 375px layout correctness
- **Slow network**: optimize for 3G-like constraints
- **Perceived performance**: critical content should appear quickly; avoid layout shifts

## Budget mindset

- Avoid unused dependencies
- Prefer built-in platform APIs and small utilities
- Code split where appropriate

## Images

- Prefer **WebP**
- Lazy-load non-critical images
- Avoid shipping large, uncompressed assets

## JS & Rendering

- Keep components small and memoize where it prevents re-render storms
- Avoid large client-only bundles when server rendering / static generation is possible

## Measurement & Gate

Before deployment:
- Run mobile Lighthouse and confirm ≥ 90
- Verify main user flows on a 375px viewport


