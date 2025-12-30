# State Management Standard (Zustand + Sync)

This document defines the state management implementation requirements referenced by the constitution (Article VII).

## Stack

- **Zustand** for client state
- **localStorage persistence** for offline resilience
- **Supabase sync** for persistence and cross-device continuity (future), without user authentication in MVP

## Principles

- Single source of truth in the UI: the Zustand store
- Persistent source of truth: Supabase tables (per constitution Article I)
- Mutations must be durable:
  - Update local state + localStorage immediately (optimistic UI)
  - Attempt sync to Supabase
  - If sync fails, queue the operation and retry

## Queue & Retry (recommended)

- Store a small operation queue in localStorage
- Retry with backoff
- Ensure operations are idempotent where possible
- Expose a “sync status” in the store for UI (e.g., “Guardando…”, “Sin conexión”)

## Store API shape (guideline)

Stores should expose:
- Mutations: add/remove/update
- Computed selectors: item count, totals (note: cart totals must use live pricing per Article II)
- Status: syncing/offline/error

## Gate

Cart operations must update both local storage and Supabase in a way that prevents silent divergence:
- If offline, operations must be queued
- On reconnect, the queue must flush and converge


