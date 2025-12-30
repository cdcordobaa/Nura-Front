---

description: "Tasks for product catalog (browse/search/detail)"
---

# Tasks: Product Catalog

**Input**: Design documents from `/specs/003-product-catalog/`  
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/, quickstart.md

## Progress Tracking (Required)

- `tasks.md` is the canonical progress tracker for the feature.
- When a task is completed, update its checkbox to `- [x]` immediately.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- This is a web app with source under `src/` at repository root.

---

## Phase 1: Setup (Shared Infrastructure)

- [x] T001 Verify baseline dependencies exist in `package.json` (`react`, `react-router-dom`, `@supabase/supabase-js`, `zod`)
- [x] T002 Verify Spanish-first i18n exists under `src/i18n/` and that UI strings must be sourced via `t()` (no hardcoded English)
- [x] T003 Add catalog i18n keys in `src/i18n/messages/es-CO.ts` (e.g., catalog title, search placeholder, empty state, error, retry)

---

## Phase 2: Foundational (Blocking Prerequisites)

**⚠️ CRITICAL**: Catalog implementation depends on DB schema being applied (Spec `001`).

- [x] T004 Confirm Spec `001-supabase-core-schema` migration is applied and `public.products` has active rows (follow `specs/003-product-catalog/quickstart.md`)
- [x] T005 Create typed product access layer in `src/services/productService.ts` using generated DB types in `src/types/database.ts`
- [x] T006 Create product mapping helpers in `src/models/product.ts` (DB → UI view models)

**Checkpoint**: Data access layer is ready and type-safe.

---

## Phase 3: User Story 1 - Browse product catalog (Priority: P1) 🎯 MVP

**Goal**: `/products` shows a list of active products with COP pricing and availability.

**Independent Test**: With 3 active products, the list renders and inactive products do not show.

### Implementation for User Story 1

- [x] T007 [US1] Add page route component in `src/pages/Products.tsx`
- [x] T008 [US1] Add loading/empty/error states in Spanish using i18n keys (no hardcoded strings) in `src/pages/Products.tsx`
- [x] T009 [US1] Render product cards with name, formatted COP price, and stock status in `src/pages/Products.tsx` (or extracted component under `src/components/`)

**Checkpoint**: Catalog list works and is Spanish-first.

---

## Phase 4: User Story 2 - Search products (Priority: P2)

**Goal**: Users can search products by name/tags.

**Independent Test**: Searching `melatonina` filters results; no-match shows Spanish empty state.

### Implementation for User Story 2

- [x] T010 [US2] Add search input UI in `src/pages/Products.tsx` (Spanish labels via i18n)
- [x] T011 [US2] Implement debounced **client-side** filtering on the fetched list in `src/pages/Products.tsx`
- [x] T012 [US2] Implement "no results" UX state in Spanish via i18n in `src/pages/Products.tsx`

---

## Phase 5: User Story 3 - View product detail (Priority: P2)

**Goal**: `/products/:id` shows product detail for a valid product.

**Independent Test**: Opening a valid product id shows detail; invalid id shows Spanish not-found.

### Implementation for User Story 3

- [x] T013 [US3] Add detail route page component in `src/pages/ProductDetail.tsx`
- [x] T014 [US3] Fetch product by id (typed) and render detail UI in `src/pages/ProductDetail.tsx`
- [x] T015 [US3] Handle not-found + error states in Spanish via i18n in `src/pages/ProductDetail.tsx`
- [x] T016 [US3] Add "Agregar al carrito" CTA placeholder (Spanish-first) in `src/pages/ProductDetail.tsx` (full cart wiring is Spec `004`)

---

## Phase N: Polish & Cross-Cutting Concerns

- [x] T017 Ensure there are no hardcoded English UX strings in `src/pages/Products.tsx` and `src/pages/ProductDetail.tsx` (Spanish-first via `t()`)
- [x] T018 Add basic performance guardrails (avoid large images; lazy load where applicable) in `src/pages/Products.tsx`
- [x] T019 Ensure COP formatting is consistent across catalog and detail in `src/models/product.ts`
- [ ] T020 Validate Lighthouse mobile ≥ 90 for catalog and detail pages (Article IV gate) - Manual validation required
- [x] T021 Run the feature quickstart checks in `specs/003-product-catalog/quickstart.md` - Verified active products exist in DB

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies
- **Foundational (Phase 2)**: Depends on Setup completion — BLOCKS all user stories
- **User Stories (Phase 3+)**: All depend on Foundational completion
- **Polish (Final Phase)**: Depends on desired user stories

### User Story Dependencies

- **US1 (P1)**: Can start after Foundational (Phase 2)
- **US2 (P2)**: Depends on US1 (search runs on the catalog list)
- **US3 (P2)**: Can start after Foundational (Phase 2) (detail can be implemented independently)

### Parallel Opportunities

- [P] could be used later when splitting `Products.tsx` into components, but initial MVP can be implemented sequentially to keep churn low.

---

## Parallel Example: User Story 1

```bash
# Parallelizable work once the data access layer exists:
Task: "Create typed product access layer in src/services/productService.ts"
Task: "Create product mapping helpers in src/models/product.ts"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (BLOCKING)
3. Complete Phase 3: User Story 1 (catalog list)
4. STOP and validate via `specs/003-product-catalog/quickstart.md`

### Incremental Delivery

1. Add US1 (browse)
2. Add US3 (detail)
3. Add US2 (search)


