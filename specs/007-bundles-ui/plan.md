# Implementation Plan: Bundles UI (List + Detail + Add to Cart)

**Branch**: `007-bundles-ui` | **Date**: 2025-12-30 | **Spec**: `specs/007-bundles-ui/spec.md`

## Summary

Implement bundles browsing:

- `/paquetes`: list bundles
- `/paquete/:id` (or slug): detail showing composition
- Add-to-cart adds bundle as a single cart item using `bundles.price_cents` for totals (Article III)

## Constitution Check

- [x] **Article III**: bundles are single priced items
- [x] **Article X**: Spanish-first UX + COP


