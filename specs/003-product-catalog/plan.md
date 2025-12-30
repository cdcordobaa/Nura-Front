# Implementation Plan: Product Catalog

**Branch**: `003-product-catalog` | **Date**: 2025-12-30 | **Spec**: `specs/003-product-catalog/spec.md`  
**Input**: Feature specification from `/specs/003-product-catalog/spec.md`

## Summary

Deliver the product catalog UX:

- `/products` list page (loading/empty/error states)
- `/products/:id` product detail page
- Search (P2) on the catalog list

All UX copy is Spanish-first and sourced from i18n (Article X), while documentation stays in English.

## Technical Context

**Language/Version**: TypeScript + React (Vite)  
**Primary Dependencies**: `@supabase/supabase-js`, `react-router-dom`, `zod` (already in repo); React Query is recommended by standards for server-state caching  
**Storage**: Supabase Postgres (public reads via RLS-filtered `products`)  
**Testing**: Vitest + React Testing Library (optional for this spec; recommended for critical paths)  
**Target Platform**: Mobile-first web  
**Project Type**: Web app  
**Performance Goals**: Keep catalog fast on mobile/3G; avoid heavy dependencies unless necessary (Article IV)  
**Constraints**:
- Spanish-first UX strings (Article X) — use `t()` from `src/i18n/`
- COP formatting using `Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 })`
- Displayed catalog prices MUST come from the current DB field `public.products.price_cents` (no client-side price source of truth)
**Scale/Scope**: MVP catalog only (no checkout, no auth)

## Constitution Check

*GATE: Must pass before implementation begins.*

- [x] **Article IX (No auth)**: catalog reads do not depend on auth
- [x] **Article X (Spanish-first)**: all user-facing copy is Spanish (Colombia) via i18n
- [x] **Article VI (Type safety)**: Supabase reads must be typed (use generated DB types)
- [ ] **Article IV (Performance)**: validate Lighthouse mobile ≥ 90 before deploy (later)

## Project Structure

### Documentation (this feature)

```text
specs/003-product-catalog/
├── plan.md
├── spec.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── supabase-queries.md
└── tasks.md
```

### Source Code (repository root)

```text
src/
├── pages/
│   ├── Products.tsx         # Route: /products
│   └── ProductDetail.tsx    # Route: /products/:id
├── services/
│   └── productService.ts
├── models/
│   └── product.ts
└── i18n/
```

**Structure Decision**: Use `src/services/*` for Supabase querying and `src/models/*` for transformations. Keep pages thin.

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| N/A | N/A | N/A |
