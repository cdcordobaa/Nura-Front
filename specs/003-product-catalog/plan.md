# Implementation Plan: Product Catalog (Browse, Search, Detail)

**Branch**: `003-product-catalog` | **Date**: 2025-12-30 | **Spec**: `specs/003-product-catalog/spec.md`

## Summary

Implement the product catalog UI backed by Supabase public reads:

- `/productos`: list + loading/empty/error states
- `/producto/:id`: detail page
- Search (client-side filtering or Supabase query; decide during implementation)

## Technical Context

- React Query recommended for catalog server-state caching (see `docs/standards/tech-stack.md`)
- Currency formatting: `Intl.NumberFormat("es-CO", { currency: "COP", maximumFractionDigits: 0 })`

## Constitution Check

- [x] **Article IX**: no auth required
- [x] **Article X**: Spanish-first UX + COP
- [ ] **Article IV**: performance budget validated during implementation


