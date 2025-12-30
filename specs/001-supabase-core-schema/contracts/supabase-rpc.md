# Contracts: Supabase RPC (Anonymous Carts)

**Feature**: `001-supabase-core-schema`  
**Source of truth**: `specs/001-supabase-core-schema/migrations/001_supabase_core_schema.sql`

## Overview

Public clients (role `anon`) MUST interact with carts via RPC only:

- `create_cart(expires_in_hours int default 72)`
- `set_cart_item_quantity(short_id text, item_type cart_item_type, item_id uuid, quantity int)`
- `get_cart_public(short_id text)`

## 1) `create_cart`

### Signature

- `create_cart(expires_in_hours int default 72)`

### Returns

Single row:

- `cart_id uuid`
- `short_id text` (6 chars)

### Errors

- If invalid interval is supplied, function clamps to minimum 1 hour.

## 2) `set_cart_item_quantity`

### Signature

- `set_cart_item_quantity(short_id text, item_type cart_item_type, item_id uuid, quantity int) -> void`

### Behavior

- Validates cart exists and is not expired.
- Validates item exists and is active:
  - `item_type='product'` → `products.is_active=true AND deleted_at is null`
  - `item_type='bundle'` → `bundles.is_active=true AND deleted_at is null`
- Quantity rules:
  - `quantity <= 0` → delete the cart line
  - `quantity > 0` → upsert consolidated line (capped at 99)

### Errors (expected)

- `cart not found`
- `cart expired`
- `quantity is required`
- `item_id is required`
- `product not available`
- `bundle not available`
- `invalid item_type`

## 3) `get_cart_public`

### Signature

- `get_cart_public(short_id text) -> rows[]`

### Returns (per row)

- Cart fields:
  - `cart_id uuid`
  - `short_id text`
  - `status text`
  - `expires_at timestamptz`
- Line fields:
  - `item_type cart_item_type`
  - `item_id uuid`
  - `name text`
  - `quantity int`
  - `currency text` (always `COP`)
  - `unit_price_cents int | null`
  - `line_total_cents int | null`
  - `is_available boolean`

### Notes

- Live pricing guarantee: `unit_price_cents` is derived from current `products.price_cents` / `bundles.price_cents`.
- If the cart is not found or expired, result is an empty set (caller treats as “not found” / “expired” UX).


