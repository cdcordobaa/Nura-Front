# Data Model: Product Catalog

**Feature**: `003-product-catalog`  
**DB source of truth**: `public.products` (from `specs/001-supabase-core-schema/`)

## Overview

This feature consumes the product catalog from Supabase and shapes it for UI rendering:

- Product list items (catalog)
- Product detail view
- Search query (client input)

## Entities

### `Product` (DB)

Source: `public.products`

Relevant fields:
- `id` (uuid)
- `name` (text)
- `description` (text)
- `images` (text[])
- `price_cents` (int)
- `currency` (text, `COP`)
- `stock` (int)
- `is_active` (boolean)
- `tags` (text[])

RLS ensures only active rows are readable by public clients.

### `ProductListItem` (UI)

Derived from `Product`:
- `id`
- `name`
- `primaryImageUrl` (from `images[0]` if present)
- `priceDisplay` (formatted COP, `es-CO`)
- `availability` (e.g., `in_stock` if `stock > 0`, otherwise `out_of_stock`)

### `ProductDetail` (UI)

Derived from `Product`:
- all list fields
- `description`
- `images` gallery
- `stock` for availability messaging

### `SearchQuery` (UI)

- `query: string` (trimmed)
- `debouncedQuery: string` (optional behavior)

## Formatting Rules (Constitution / Standards)

- All user-facing strings are Spanish-first via i18n (Article X).
- Currency formatting uses `es-CO` and `COP` with no decimals (see `docs/standards/i18n-currency.md`).


