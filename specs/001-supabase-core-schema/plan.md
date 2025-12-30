# Implementation Plan: Supabase Core Schema (Products, Bundles, Anonymous Carts)

**Branch**: `001-supabase-core-schema` | **Date**: 2025-12-30 | **Spec**: `specs/001-supabase-core-schema/spec.md`  
**Input**: Feature specification from `/specs/001-supabase-core-schema/spec.md`

## Summary

Create the minimum Supabase Postgres schema to support:

- Public product + bundle catalog reads
- Anonymous carts addressed by a 6-character `short_id`
- Cart mutations by `short_id` through constrained RPC only
- Public cart reads by `short_id` with **live pricing** from current DB prices

## Technical Context

**Storage**: Supabase Postgres  
**Security**: RLS enabled everywhere + least privilege access  
**No auth**: No `auth.uid()`, no sessions required  
**Pricing**: source of truth in DB (`products.price_cents`, `bundles.price_cents`)  

## Constitution Check

*GATE: Must pass before any app implementation begins.*

- [x] **Article I**: DB-first migration authored (this spec)
- [x] **Article II**: live pricing via RPC join on current prices
- [x] **Article III**: bundles are single priced items
- [x] **Article IX**: no auth dependencies in schema/RPC

## Project Structure (this feature)

```text
specs/001-supabase-core-schema/
├── spec.md
├── plan.md
├── tasks.md
└── migrations/
    └── 001_supabase_core_schema.sql
```

## Design Decisions (spliced from the plan)

- **Catalog is public**: RLS allows `select` of active rows on `products`/`bundles`/`bundle_products`.
- **Carts are not public tables**: `anon` has no table privileges on `carts`/`cart_items`.
- **RPC-only cart access**: `anon` can execute:
  - `create_cart(expires_in_hours)`
  - `set_cart_item_quantity(short_id, item_type, item_id, quantity)`
  - `get_cart_public(short_id)`
- **No PII storage**: carts contain no delivery/customer details (per RLS patterns doc).

## Rollout / Verification

1. Apply migration in Supabase.
2. Validate catalog read:
   - `anon` can `select` active products/bundles (and bundle composition).
3. Validate cart workflow:
   - `anon` can execute `create_cart()` → gets `short_id`
   - `anon` can add/update/remove items via `set_cart_item_quantity(...)`
   - `anon` can read via `get_cart_public(short_id)` with live prices
   - `anon` cannot read `carts`/`cart_items` tables directly

## Out of Scope (explicit)

- Orders table and persistence (WhatsApp flow handles order taking in MVP)
- Auth (must remain absent)
- Payment processing


