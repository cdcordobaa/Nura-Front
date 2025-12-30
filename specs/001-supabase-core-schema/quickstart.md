# Quickstart: Supabase Core Schema (Products, Bundles, Anonymous Carts)

**Feature**: `001-supabase-core-schema`  
**Date**: 2025-12-30

## Prerequisites

- Supabase project created
- Supabase CLI available (preferred) OR ability to run SQL in Supabase SQL editor
- If available: MCP server access to the correct Supabase project (agent can execute the migration directly via MCP)

## 1) Apply migration

Apply:

- `specs/001-supabase-core-schema/migrations/001_supabase_core_schema.sql`

### Using MCP (agent)

If the agent has MCP access to Supabase, it MUST apply this migration by executing the SQL via MCP (creating all tables/types/triggers/RLS/RPC) before any app implementation begins.

**Note**: When migrations are applied via MCP, they are automatically tracked in Supabase migration history. The canonical migration files are stored in `supabase/migrations/` (see `.specify/memory/migration-conventions.md` for details). The spec copy in `specs/001-supabase-core-schema/migrations/` serves as documentation only.

### Using Supabase SQL editor

1. Open Supabase → SQL Editor
2. Paste the migration contents
3. Run

### Using Supabase CLI (recommended)

1. Copy the SQL into your Supabase migrations directory (in your Supabase-managed repo)
2. Run the migrations command you use in your environment (varies by setup)

## 2) Seed minimal catalog data

Insert a few products and a bundle (example values):

```sql
insert into public.products (name, price_cents, stock, is_active)
values
  ('Melatonina 3mg', 39000, 10, true),
  ('Magnesio glicinato', 59000, 0, true),
  ('Producto inactivo', 12345, 10, false);

insert into public.bundles (name, price_cents, is_active)
values
  ('Pack Sueño', 89000, true);
```

Optionally add bundle composition (display only):

```sql
insert into public.bundle_products (bundle_id, product_id, quantity, sort_order)
select b.id, p.id, 1, 0
from public.bundles b
join public.products p on p.name = 'Melatonina 3mg'
where b.name = 'Pack Sueño';
```

## 3) Smoke test RLS (catalog)

As an anonymous/public client, you should only see active rows.

In Supabase SQL editor (as service role you can still query everything), manually verify:

```sql
select id, name, is_active from public.products order by created_at desc;
select id, name, is_active from public.bundles order by created_at desc;
```

Then verify from the client side later (frontend) that inactive rows do not appear.

## 4) Smoke test RPC (anonymous carts)

### Create cart

```sql
select * from public.create_cart(72);
```

Copy the returned `short_id`.

### Add item (quantity=2)

```sql
-- Replace placeholders:
--   {SHORT_ID} with the returned short_id
--   {PRODUCT_ID} with an existing active product uuid
select public.set_cart_item_quantity('{SHORT_ID}', 'product', '{PRODUCT_ID}', 2);
```

### Read cart with live pricing

```sql
select * from public.get_cart_public('{SHORT_ID}');
```

### Live pricing check

1. Update price:

```sql
update public.products set price_cents = price_cents + 1000
where id = '{PRODUCT_ID}';
```

2. Re-run:

```sql
select * from public.get_cart_public('{SHORT_ID}');
```

You should see the new `unit_price_cents` and `line_total_cents`.

## 5) What’s next

- Implement frontend scaffold (Spec `002`)
- Implement product catalog (Spec `003`)
- Implement foundation reconciliation (Spec `004`)
- Implement cart store + sync (Spec `005`)
- Implement public cart page + WhatsApp link (Spec `006`)


