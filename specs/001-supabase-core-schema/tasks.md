---

description: "Tasks for Supabase Core Schema (Products, Bundles, Anonymous Carts)"
---

# Tasks: Supabase Core Schema (Products, Bundles, Anonymous Carts)

**Input**: Design documents from `/specs/001-supabase-core-schema/`  
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/, quickstart.md

**Tests**: No automated tests requested for this feature. Use the SQL/RPC smoke checks in `quickstart.md`.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- This feature is DB-first and ships as documentation + SQL migration only.

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Ensure the feature doc structure is present and consistent

- [ ] T001 Verify feature docs exist in `specs/001-supabase-core-schema/` (`spec.md`, `plan.md`, `research.md`, `data-model.md`, `quickstart.md`)
- [ ] T002 Verify migration file exists at `specs/001-supabase-core-schema/migrations/001_supabase_core_schema.sql`
- [ ] T003 Verify RPC contract doc exists at `specs/001-supabase-core-schema/contracts/supabase-rpc.md`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Apply DB-first migration + validate least-privilege access model

**⚠️ CRITICAL**: No other feature implementation may begin until this phase is complete (Constitution Article I)

- [ ] T004 Apply migration to Supabase: execute `specs/001-supabase-core-schema/migrations/001_supabase_core_schema.sql` (preferred: via MCP Supabase connection if available; otherwise via Supabase CLI or SQL editor)
- [ ] T005 Verify RLS enabled on all tables: `products`, `bundles`, `bundle_products`, `carts`, `cart_items`
- [ ] T006 Verify catalog RLS policies:
  - `products` policy only exposes `is_active=true AND deleted_at is null`
  - `bundles` policy only exposes `is_active=true AND deleted_at is null`
  - `bundle_products` only exposes rows when both sides are active
- [ ] T007 Verify cart table privileges are revoked for `anon` and `authenticated`:
  - `public.carts`
  - `public.cart_items`
- [ ] T008 Verify RPC execution grants exist for `anon`:
  - `public.create_cart(int)`
  - `public.set_cart_item_quantity(text, cart_item_type, uuid, int)`
  - `public.get_cart_public(text)`

**Checkpoint**: Foundation ready — DB schema applied, RLS active, and public access is least-privilege.

---

## Phase 3: User Story 1 - Consultar catálogo público (Priority: P1) 🎯 MVP

**Goal**: Public clients can read the active catalog (products + bundles + bundle composition).

**Independent Test**: With seeded rows, a public client can retrieve only active catalog rows.

### Implementation for User Story 1

- [ ] T009 [US1] Seed minimal data in Supabase: 3 `products` (2 active, 1 inactive) and 1 `bundle` in `public.products`/`public.bundles`
- [ ] T010 [US1] Seed bundle composition in `public.bundle_products` (display-only)
- [ ] T011 [US1] Validate catalog read behavior for inactive rows (inactive should not appear for public clients)

**Checkpoint**: Catalog reads work and respect RLS.

---

## Phase 4: User Story 2 - Crear carrito anónimo con `short_id` (Priority: P1)

**Goal**: Public clients can create anonymous carts and receive a 6-character `short_id`.

**Independent Test**: Call `create_cart()` and confirm `short_id` length=6 and unique.

### Implementation for User Story 2

- [ ] T012 [US2] Execute `public.create_cart(72)` and record `short_id` result (use `specs/001-supabase-core-schema/quickstart.md`)
- [ ] T013 [US2] Validate `short_id` is exactly 6 characters and unique across multiple calls

**Checkpoint**: Cart creation is functional and returns shareable IDs.

---

## Phase 5: User Story 3 - Mutar carrito por `short_id` (Priority: P1)

**Goal**: Public clients can add/update/remove items by `short_id` via RPC only.

**Independent Test**: Add item qty=2, update qty, then set qty=0 to remove.

### Implementation for User Story 3

- [ ] T014 [US3] Add an active product to the cart using `public.set_cart_item_quantity(short_id, 'product', product_id, 2)`
- [ ] T015 [US3] Update the same product quantity to 3 and verify consolidation (no duplicate cart lines)
- [ ] T016 [US3] Remove the product by setting quantity to 0 and verify the line is deleted
- [ ] T017 [US3] Negative test: attempt to add inactive product; confirm RPC rejects with expected error

**Checkpoint**: Cart mutation works only via RPC and enforces validation rules.

---

## Phase 6: User Story 4 - Leer carrito público con live pricing (Priority: P1)

**Goal**: Public clients can read cart lines with current prices and availability.

**Independent Test**: Change price in `products` and verify `get_cart_public` reflects new price.

### Implementation for User Story 4

- [ ] T018 [US4] Add an active item and call `public.get_cart_public(short_id)`; verify `unit_price_cents` and `line_total_cents`
- [ ] T019 [US4] Live pricing test: update `public.products.price_cents` and re-run `get_cart_public(short_id)`; verify prices changed
- [ ] T020 [US4] Availability test: set `public.products.is_active=false` and verify `get_cart_public` returns `is_available=false`

**Checkpoint**: Live pricing and availability rules are enforced at read time.

---

## Phase N: Polish & Cross-Cutting Concerns

**Purpose**: Cross-cutting validations and documentation polish

- [ ] T021 Run the full quickstart end-to-end: `specs/001-supabase-core-schema/quickstart.md`
- [ ] T022 Document any environment-specific migration steps (if your Supabase workflow differs) in `specs/001-supabase-core-schema/quickstart.md`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies
- **Foundational (Phase 2)**: Depends on Setup completion — BLOCKS all user stories
- **User Stories (Phase 3+)**: All depend on Foundational completion
- **Polish (Final Phase)**: Depends on desired user stories

### User Story Dependencies

- **US1**: after Foundational
- **US2**: after Foundational (independent of US1)
- **US3**: depends on US2 (needs a `short_id`)
- **US4**: depends on US2 and US3 (needs a cart with items)

### Parallel Opportunities

- [P] not used heavily here because DB migration + verification is sequential, but data seeding and catalog verification can run in parallel with other verification tasks once the migration is applied.


