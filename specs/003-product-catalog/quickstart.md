# Quickstart: Product Catalog

**Feature**: `003-product-catalog`  
**Date**: 2025-12-30

## Prerequisites

- Spec `001-supabase-core-schema` migration applied and products seeded
- Frontend runs locally (`npm run dev`)

## 1) Seed a few active products (Supabase)

If you don’t have products yet, insert a few (example):

```sql
insert into public.products (name, description, price_cents, stock, is_active, images, tags)
values
  ('Melatonina 3mg', 'Ayuda para conciliar el sueño.', 39000, 10, true, array['https://example.com/melatonina.webp'], array['sueño']),
  ('Magnesio glicinato', 'Soporte para descanso y recuperación.', 59000, 0, true, array[]::text[], array['magnesio']);
```

## 2) Verify catalog route

Once implemented:

- Open `/products`
- Expect:
  - Spanish-first loading/empty/error states via i18n
  - COP formatting (no decimals)

## 3) Verify product detail

Once implemented:

- Open `/products/:id` for a known product id
- Expect:
  - Spanish-first UI copy
  - Shows description/images and price

## 4) Verify search (P2)

Once implemented:

- Search for `melatonina`
- Expect only matching products shown; if none match, show a Spanish empty state message.


