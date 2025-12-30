# Implementation Plan: Cart MVP (Zustand + localStorage + Supabase sync)

**Branch**: `005-cart-mvp-sync` | **Date**: 2025-12-30 | **Spec**: `specs/005-cart-mvp-sync/spec.md`

## Summary

Implement an anonymous cart store and UI with:

- Zustand as UI source of truth
- localStorage persistence
- Supabase RPC sync using `short_id`
- Offline-safe operation queue and retry/backoff
- Live pricing for totals via `get_cart_public(short_id)`

## Standards Alignment

Implementation MUST follow:

- Layered architecture (Presentation → State → Service → Model → Utility): `docs/standards/front-architecture.md`
- Separation of concerns: `docs/standards/separation-of-concerns.md`
- State management patterns (Zustand + persistence + sync queue): `docs/standards/state-management.md`

## Constitution Check

- [x] **Article II**: totals derived from DB prices (RPC)
- [x] **Article VII**: Zustand + persistence + sync queue
- [x] **Article IX**: anonymous carts only


