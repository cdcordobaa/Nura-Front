# Research: Product Catalog

**Feature**: `003-product-catalog`  
**Date**: 2025-12-30

## Decisions

### Decision: Use RLS-filtered public reads for products

- **Decision**: Read `public.products` as an anonymous client; rely on DB RLS to expose only active products.
- **Rationale**: Keeps catalog simple and aligns with no-auth MVP.
- **Alternatives considered**: Adding an Edge Function proxy. Rejected as unnecessary for MVP unless we need rate limiting or data shaping.

### Decision: Spanish-first UX via i18n dictionary

- **Decision**: All UI strings come from `src/i18n/` (default locale `es-CO`).
- **Rationale**: Constitution Article X requires Colombian Spanish for user-facing copy; i18n prevents hardcoded English strings.

### Decision: Server-state caching approach

- **Decision**: Prefer React Query for product list/detail caching when implementing.
- **Rationale**: Repo standards recommend React Query for server-state (catalog), while cart state stays in Zustand (later spec).
- **Alternatives considered**: Zustand-only caching. Rejected for catalog because it mixes UI state with server cache concerns.


