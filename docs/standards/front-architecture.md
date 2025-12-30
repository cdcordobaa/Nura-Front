# Frontend Architecture Standard (React + Zustand)

This document is the **project-specific** frontend architecture standard for this repo.

It is derived from `docs/arch/front-arch.md`, but **adapted to our constitution**:
- **No authentication in MVP** (no login/signup/user accounts)
- **WhatsApp checkout only** (no payment gateway / payment forms)
- **TypeScript-first** (no JavaScript-only implementation files)

Use this as the “source of truth” for how we structure UI + state + services.

## Layered Architecture (5 layers)

```
Presentation (pages + components)
  ↓ reads/subscribes
State (Zustand stores)
  ↓ calls
Service (Supabase/API integrations)
  ↓ transforms/validates
Model (data mapping + business rules)
  ↓ uses
Utility (pure helpers: formatters, ids, etc.)
```

### Rules

- **Presentation**: orchestrates UI and calls store actions. Avoid business logic here.
- **State**: holds UI-facing state, exposes actions + selectors, handles optimistic updates + sync.
- **Service**: talks to Supabase (queries/RPC), WhatsApp link generation, etc.
- **Model**: maps raw data ↔ UI models; contains business rules (but not UI concerns).
- **Utility**: pure helpers (format COP, `short_id` generation, invariant checks).

## Component Hierarchy (Pages → Organisms → Molecules → Atoms)

- **Pages**: route containers; layout composition + initial orchestration.
- **Organisms**: store-connected feature sections (Cart panel, Product grid).
- **Molecules**: reusable presentational composites; **props-only** (default rule).
- **Atoms**: primitive UI elements.

### Store connection rule

- **Default**: only **Organisms** connect to Zustand stores.
- **Exception**: if a Molecule connects to a store for performance, it must be documented in the component and kept minimal (no side effects).

## Store Structure (domain-driven)

Split Zustand stores by domain, aligned with this product’s MVP:

- `useProductStore`: catalog, search, product detail
- `useCartStore`: cart items, syncing, computed counts
- `useBundleStore`: bundle listing/detail (if needed separately)
- `useUIStore`: modals/toasts/global loading

### Important MVP constraints

- **No `useUserStore` for auth** in MVP (we don’t do accounts).
- “Checkout” is **WhatsApp message/link generation**, not payments.
- Cart totals must follow live pricing (see constitution Article II).

## Folder Structure (TypeScript)

Guideline (adapt as needed, but keep the layers clear):

```
src/
  pages/                       # Routes (containers)
  components/
    features/                  # Organisms (store-connected)
    molecules/                 # Reusable presentational (props-first)
    atoms/                     # Primitive UI
  stores/                      # Zustand stores
  services/                    # Supabase + external integrations
  models/                      # mappers + business rules + validation
  utils/                       # pure helpers (formatters, ids)
  styles/
```

TypeScript expectations:
- `.ts` for non-React modules
- `.tsx` for React components
- Avoid `.js` / `.jsx` for project code

## WhatsApp Checkout (architecture note)

“Checkout” flows must:
- Read the cart (from store)
- Ensure totals/prices are computed using live pricing
- Generate a **Spanish** WhatsApp message + `wa.me` link
- Link to the public cart page `/cart/{short_id}`

Implementation details should live in Service/Utility layers (not in UI components).

## Reference

For the longer, more general guide (including extra examples), see:
- `docs/arch/front-arch.md`


