# Implementation Plan: Cart MVP (Zustand + localStorage + Supabase sync)

**Branch**: `004-cart-mvp-sync` | **Date**: 2025-12-30 | **Spec**: `specs/004-cart-mvp-sync/spec.md`

## Summary

Implement an anonymous cart store and UI with:

- Zustand as UI source of truth
- localStorage persistence
- Supabase RPC sync using `short_id`
- Offline-safe operation queue and retry/backoff
- Live pricing for totals via `get_cart_public(short_id)`

## Constitution Check

- [x] **Article II**: totals derived from DB prices (RPC)
- [x] **Article VII**: Zustand + persistence + sync queue
- [x] **Article IX**: anonymous carts only


