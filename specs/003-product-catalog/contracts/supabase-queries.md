# Contracts: Supabase Queries (Product Catalog)

**Feature**: `003-product-catalog`  
**DB dependency**: `public.products` from `specs/001-supabase-core-schema/`

## Overview

Catalog reads are public (no auth). The database enforces visibility via RLS:

- Only `is_active=true AND deleted_at is null` products are readable for `anon`.

## Query: List products

### Purpose

Populate `/products`.

### Contract

- Source table: `public.products`
- Filter: active only (RLS)
- Recommended client-side ordering: newest or name (exact ordering decision can be made in implementation)

### Fields required (minimum)

- `id`
- `name`
- `images`
- `price_cents`
- `currency`
- `stock`
- `tags`

## Query: Product by id

### Purpose

Populate `/products/:id`.

### Contract

- Source table: `public.products`
- Filter: `id = :id` (and RLS will hide inactive rows)
- If no row returned: treat as not found

### Fields required

- all list fields
- `description`

## Search behavior (P2)

MVP decision:

- Use **client-side filtering** on the already fetched product list.

Rationale:
- Keeps implementation simple and avoids introducing additional query complexity in MVP.

Future upgrade (if catalog grows):
- Move to Supabase filtering (partial match on `name` and optionally `tags`) and keep client-side debouncing.


