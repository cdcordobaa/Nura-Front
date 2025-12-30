---

description: "Tasks for Supabase Core Schema (Products, Bundles, Anonymous Carts)"
---

# Tasks: Supabase Core Schema (Products, Bundles, Anonymous Carts)

**Input**: `specs/001-supabase-core-schema/spec.md`, `specs/001-supabase-core-schema/plan.md`  
**Prerequisites**: None (DB-first feature)  
**Tests**: DB verification steps are included (SQL/RPC smoke checks)

## Phase 1: DB-first migration (BLOCKING)

- [ ] T001 Create migration: `specs/001-supabase-core-schema/migrations/001_supabase_core_schema.sql`
- [ ] T002 Apply migration to Supabase (CLI migrations in the Supabase environment)
- [ ] T003 Verify RLS enabled on all tables
- [ ] T004 Verify table privileges:
  - `anon` can `select` only active `products`/`bundles` (+ composition)
  - `anon` cannot `select/insert/update/delete` `carts`/`cart_items`
- [ ] T005 Verify RPC execution for `anon`:
  - `create_cart`
  - `set_cart_item_quantity`
  - `get_cart_public`

## Phase 2: Data seeding (recommended)

- [ ] T010 Seed at least 3 `products` (active/inactive) to verify RLS filtering
- [ ] T011 Seed at least 1 `bundle` + `bundle_products` to verify composition reads

## Phase 3: Manual verification checklist (DB)

- [ ] T020 `create_cart()` returns `short_id` length=6 and unique
- [ ] T021 `set_cart_item_quantity(..., quantity=2)` creates/updates consolidated line
- [ ] T022 `set_cart_item_quantity(..., quantity=0)` deletes line
- [ ] T023 Price change test: update `products.price_cents`, confirm `get_cart_public` reflects new price
- [ ] T024 Availability test: set `is_active=false`, confirm `get_cart_public` marks `is_available=false`


