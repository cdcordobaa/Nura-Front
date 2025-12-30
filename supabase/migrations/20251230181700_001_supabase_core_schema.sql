-- Canonical migration location for Supabase CLI:
--   supabase/migrations/<timestamp>_name.sql
--
-- This file is intentionally kept in sync with:
--   specs/001-supabase-core-schema/migrations/001_supabase_core_schema.sql
--
-- Supabase Core Schema: Products, Bundles, Anonymous Carts (No Auth)
-- DB-first migration: schema + constraints + RLS + RPC
--
-- Constitution alignment:
-- - Article I: DB-first + RLS
-- - Article II: cart stores IDs/qty only; totals from current DB prices
-- - Article III: bundles are single priced cart items
-- - Article IX: no auth in MVP

begin;

create extension if not exists pgcrypto;

-- -----------------------------------------------------------------------------
-- Types
-- -----------------------------------------------------------------------------
do $$
begin
  create type public.cart_item_type as enum ('product', 'bundle');
exception
  when duplicate_object then null;
end $$;

-- -----------------------------------------------------------------------------
-- Catalog tables
-- -----------------------------------------------------------------------------
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text unique,
  name text not null,
  description text,
  category text,
  tags text[] not null default '{}',
  images text[] not null default '{}',
  price_cents integer not null check (price_cents >= 0),
  currency text not null default 'COP' check (currency = 'COP'),
  stock integer not null default 0 check (stock >= 0),
  is_active boolean not null default true,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.bundles (
  id uuid primary key default gen_random_uuid(),
  slug text unique,
  name text not null,
  description text,
  tags text[] not null default '{}',
  images text[] not null default '{}',
  price_cents integer not null check (price_cents >= 0),
  currency text not null default 'COP' check (currency = 'COP'),
  is_active boolean not null default true,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Optional composition (future-proof; bundles remain single priced items in cart)
create table if not exists public.bundle_products (
  bundle_id uuid not null references public.bundles(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete restrict,
  quantity integer not null default 1 check (quantity >= 1 and quantity <= 99),
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  primary key (bundle_id, product_id)
);

create index if not exists bundle_products_product_id_idx on public.bundle_products(product_id);

-- -----------------------------------------------------------------------------
-- Cart tables (anonymous)
-- -----------------------------------------------------------------------------
create table if not exists public.carts (
  id uuid primary key default gen_random_uuid(),
  short_id text not null unique,
  status text not null default 'open' check (status in ('open', 'submitted', 'expired')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  expires_at timestamptz
);

create table if not exists public.cart_items (
  id uuid primary key default gen_random_uuid(),
  cart_id uuid not null references public.carts(id) on delete cascade,
  item_type public.cart_item_type not null,
  product_id uuid references public.products(id) on delete restrict,
  bundle_id uuid references public.bundles(id) on delete restrict,
  quantity integer not null check (quantity >= 1 and quantity <= 99),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint cart_items_exactly_one_ref check (
    (item_type = 'product' and product_id is not null and bundle_id is null) or
    (item_type = 'bundle' and bundle_id is not null and product_id is null)
  )
);

create unique index if not exists cart_items_unique_product
  on public.cart_items (cart_id, product_id)
  where (item_type = 'product');

create unique index if not exists cart_items_unique_bundle
  on public.cart_items (cart_id, bundle_id)
  where (item_type = 'bundle');

create index if not exists cart_items_cart_id_idx
  on public.cart_items (cart_id);

-- -----------------------------------------------------------------------------
-- updated_at helper
-- -----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end $$;

drop trigger if exists set_updated_at on public.products;
create trigger set_updated_at before update on public.products
for each row execute function public.set_updated_at();

drop trigger if exists set_updated_at on public.bundles;
create trigger set_updated_at before update on public.bundles
for each row execute function public.set_updated_at();

drop trigger if exists set_updated_at on public.carts;
create trigger set_updated_at before update on public.carts
for each row execute function public.set_updated_at();

drop trigger if exists set_updated_at on public.cart_items;
create trigger set_updated_at before update on public.cart_items
for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- short_id generation (6 chars, readable alphabet without ambiguous chars)
-- -----------------------------------------------------------------------------
create or replace function public.generate_readable_id(p_length int)
returns text
language plpgsql
as $$
declare
  alphabet constant text := '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  bytes bytea;
  i int;
  idx int;
  out_text text := '';
begin
  if p_length <= 0 then
    raise exception 'p_length must be positive';
  end if;

  -- Supabase installs pgcrypto in schema `extensions` (not `public`).
  -- This function may be called from SECURITY DEFINER code with a restricted search_path,
  -- so we schema-qualify to avoid "function gen_random_bytes(...) does not exist".
  bytes := extensions.gen_random_bytes(p_length);
  for i in 0..(p_length - 1) loop
    idx := (get_byte(bytes, i) % length(alphabet)) + 1;
    out_text := out_text || substr(alphabet, idx, 1);
  end loop;
  return out_text;
end $$;

create or replace function public.assign_cart_short_id()
returns trigger
language plpgsql
as $$
declare
  candidate text;
  attempts int := 0;
begin
  if new.short_id is not null and new.short_id <> '' then
    return new;
  end if;

  loop
    attempts := attempts + 1;
    candidate := public.generate_readable_id(6);
    exit when not exists (select 1 from public.carts c where c.short_id = candidate);
    if attempts >= 30 then
      raise exception 'could not generate unique cart short_id after % attempts', attempts;
    end if;
  end loop;

  new.short_id := candidate;
  return new;
end $$;

drop trigger if exists carts_assign_short_id on public.carts;
create trigger carts_assign_short_id
before insert on public.carts
for each row execute function public.assign_cart_short_id();

-- -----------------------------------------------------------------------------
-- RLS + privileges
-- -----------------------------------------------------------------------------
alter table public.products enable row level security;
alter table public.bundles enable row level security;
alter table public.bundle_products enable row level security;
alter table public.carts enable row level security;
alter table public.cart_items enable row level security;

-- Catalog: allow public read of active rows only
drop policy if exists products_public_read on public.products;
create policy products_public_read
on public.products
for select
to anon, authenticated
using (is_active = true and deleted_at is null);

drop policy if exists bundles_public_read on public.bundles;
create policy bundles_public_read
on public.bundles
for select
to anon, authenticated
using (is_active = true and deleted_at is null);

drop policy if exists bundle_products_public_read on public.bundle_products;
create policy bundle_products_public_read
on public.bundle_products
for select
to anon, authenticated
using (
  exists (
    select 1 from public.bundles b
    where b.id = bundle_products.bundle_id
      and b.is_active = true and b.deleted_at is null
  )
  and exists (
    select 1 from public.products p
    where p.id = bundle_products.product_id
      and p.is_active = true and p.deleted_at is null
  )
);

-- Carts: no direct public access (RPC only)
revoke all on table public.carts from anon, authenticated;
revoke all on table public.cart_items from anon, authenticated;

-- -----------------------------------------------------------------------------
-- RPC: Anonymous-safe cart access by short_id (SECURITY DEFINER)
-- -----------------------------------------------------------------------------
create or replace function public.create_cart(p_expires_in_hours int default 72)
returns table (cart_id uuid, short_id text)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_cart_id uuid;
  v_short_id text;
  v_expires_at timestamptz;
begin
  v_expires_at := now() + make_interval(hours => greatest(p_expires_in_hours, 1));

  insert into public.carts (expires_at)
  values (v_expires_at)
  returning id, carts.short_id into v_cart_id, v_short_id;

  cart_id := v_cart_id;
  short_id := v_short_id;
  return next;
end $$;

create or replace function public.set_cart_item_quantity(
  p_short_id text,
  p_item_type public.cart_item_type,
  p_item_id uuid,
  p_quantity int
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_cart_id uuid;
  v_expires_at timestamptz;
  v_is_valid_item boolean;
begin
  select c.id, c.expires_at
    into v_cart_id, v_expires_at
  from public.carts c
  where c.short_id = p_short_id
  limit 1;

  if v_cart_id is null then
    raise exception 'cart not found';
  end if;

  if v_expires_at is not null and v_expires_at <= now() then
    raise exception 'cart expired';
  end if;

  if p_quantity is null then
    raise exception 'quantity is required';
  end if;

  if p_quantity <= 0 then
    delete from public.cart_items ci
    where ci.cart_id = v_cart_id
      and (
        (p_item_type = 'product' and ci.product_id = p_item_id) or
        (p_item_type = 'bundle' and ci.bundle_id = p_item_id)
      );
    return;
  end if;

  if p_item_id is null then
    raise exception 'item_id is required';
  end if;

  if p_item_type = 'product' then
    select exists (
      select 1 from public.products p
      where p.id = p_item_id and p.is_active = true and p.deleted_at is null
    ) into v_is_valid_item;

    if v_is_valid_item is not true then
      raise exception 'product not available';
    end if;

    insert into public.cart_items (cart_id, item_type, product_id, quantity)
    values (v_cart_id, 'product', p_item_id, least(p_quantity, 99))
    on conflict (cart_id, product_id) where (item_type = 'product')
    do update set quantity = excluded.quantity;

  elsif p_item_type = 'bundle' then
    select exists (
      select 1 from public.bundles b
      where b.id = p_item_id and b.is_active = true and b.deleted_at is null
    ) into v_is_valid_item;

    if v_is_valid_item is not true then
      raise exception 'bundle not available';
    end if;

    insert into public.cart_items (cart_id, item_type, bundle_id, quantity)
    values (v_cart_id, 'bundle', p_item_id, least(p_quantity, 99))
    on conflict (cart_id, bundle_id) where (item_type = 'bundle')
    do update set quantity = excluded.quantity;

  else
    raise exception 'invalid item_type';
  end if;
end $$;

create or replace function public.get_cart_public(p_short_id text)
returns table (
  cart_id uuid,
  short_id text,
  status text,
  expires_at timestamptz,
  item_type public.cart_item_type,
  item_id uuid,
  name text,
  quantity int,
  unit_price_cents int,
  currency text,
  line_total_cents int,
  is_available boolean
)
language sql
security definer
set search_path = public
as $$
with cart_base as (
  select c.id, c.short_id, c.status, c.expires_at
  from public.carts c
  where c.short_id = p_short_id
    and (c.expires_at is null or c.expires_at > now())
  limit 1
),
lines as (
  select
    cb.id as cart_id,
    cb.short_id,
    cb.status,
    cb.expires_at,
    ci.item_type,
    case
      when ci.item_type = 'product' then ci.product_id
      when ci.item_type = 'bundle' then ci.bundle_id
    end as item_id,
    case
      when ci.item_type = 'product' then p.name
      when ci.item_type = 'bundle' then b.name
    end as name,
    ci.quantity,
    case
      when ci.item_type = 'product'
        and p.id is not null and p.is_active = true and p.deleted_at is null
        and p.currency = 'COP'
        then p.price_cents
      when ci.item_type = 'bundle'
        and b.id is not null and b.is_active = true and b.deleted_at is null
        and b.currency = 'COP'
        then b.price_cents
      else null
    end as unit_price_cents
  from cart_base cb
  left join public.cart_items ci on ci.cart_id = cb.id
  left join public.products p on p.id = ci.product_id
  left join public.bundles b on b.id = ci.bundle_id
)
select
  l.cart_id,
  l.short_id,
  l.status,
  l.expires_at,
  l.item_type,
  l.item_id,
  l.name,
  l.quantity,
  l.unit_price_cents,
  'COP'::text as currency,
  case
    when l.unit_price_cents is not null and l.quantity is not null
      then l.unit_price_cents * l.quantity
    else null
  end as line_total_cents,
  (l.unit_price_cents is not null) as is_available
from lines l
order by l.item_type, l.name;
$$;

grant execute on function public.create_cart(int) to anon, authenticated;
grant execute on function public.set_cart_item_quantity(text, public.cart_item_type, uuid, int) to anon, authenticated;
grant execute on function public.get_cart_public(text) to anon, authenticated;

commit;


