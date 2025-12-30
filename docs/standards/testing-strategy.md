# Testing Strategy Standard (MVP)

This document defines the **official testing strategy** for this repo.

It is derived from `docs/arch/testing-strategy.md`, but **adapted to our constitution**:
- **WhatsApp checkout only** (no payment processing flows in MVP)
- **No authentication in MVP**
- **Cart uses live pricing** (totals must come from backend prices)
- **Spanish-first UX**

## Philosophy

Test the 20% of code that protects 80% of business risk:
- Cart math + inventory constraints
- WhatsApp checkout link/message generation
- Live pricing fetch logic (the “no stale price” rule)
- Data transforms and schema boundary validation

Avoid spending time testing:
- Pure presentational components
- Third-party libraries (Supabase client internals)

## Tooling (recommended)

- **Vitest**
- **Testing Library (React)**
- **jsdom**

## What to test (priority)

- **P0 (must)**:
  - Cart mutations and derived selectors
  - Live pricing calculation path (queries current prices)
  - WhatsApp checkout message formatting (Spanish) + `wa.me` link generation
  - Bundle handling as single priced cart item
- **P1 (should)**:
  - Models/mappers
  - Error/offline behavior (queued mutations)
- **P2 (optional)**:
  - Complex UI interaction components only

## Mocks (guideline)

- Mock Supabase at the boundary (`@/lib/supabase`) for unit tests.
- Do not build tests around auth sessions (there is no auth in MVP).

## Integration flow tests (MVP)

If you add integration tests, prefer flows like:
- Add item → Cart shows item → “Finalizar por WhatsApp” creates correct `wa.me` link
- Public cart page `/cart/{short_id}` renders from DB data

## Reference

For a longer discussion and extra examples, see:
- `docs/arch/testing-strategy.md`


