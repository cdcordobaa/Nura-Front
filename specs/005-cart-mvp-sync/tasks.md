---

description: "Tasks for cart MVP store + sync (Zustand + localStorage + Supabase)"
---

# Tasks: Cart MVP (Zustand + localStorage + Supabase sync)

**Input**: `specs/005-cart-mvp-sync/spec.md`, `specs/005-cart-mvp-sync/plan.md`

## Phase 1: Store + persistence

- [ ] T001 Define cart store API (add/remove/update/clear + status flags)
- [ ] T002 Implement localStorage persistence

## Phase 2: Supabase sync

- [ ] T010 Implement RPC calls:
  - `create_cart`
  - `set_cart_item_quantity`
  - `get_cart_public`
- [ ] T011 Implement offline-safe queue + retry/backoff

## Phase 3: UI wiring

- [ ] T020 Wire “Agregar al carrito” from product pages to store
- [ ] T021 Implement `/carrito` view (or sidebar) with Spanish-first strings
- [ ] T022 Display totals from live pricing RPC result


