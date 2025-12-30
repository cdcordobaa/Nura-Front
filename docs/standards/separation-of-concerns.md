# Separation of Concerns Standard (Data vs Logic vs UI)

This document is the **project-specific** separation-of-concerns standard for this repo.

It is derived from `docs/arch/layers-arch-guide.md`, but **adapted to our constitution**:
- **No authentication in MVP**
- **WhatsApp checkout only**
- **Spanish-first UI**
- **Cart live pricing**
- **TypeScript-first**

## The rule (golden)

Each module/component should do **one** job:
- **Data**: fetch/store/transform
- **Logic**: decide/validate/orchestrate
- **UI**: render/compose/style

Avoid “god components” that fetch data, calculate business rules, and render complex UI all in one file.

## 3 layers (what goes where)

```
Presentation (UI)
  ↑ receives props + callbacks
Business Logic (headless)
  ↑ reads/writes via stores/services
Data (state + services + models)
```

### Data layer

Includes:
- Supabase services (typed)
- React Query hooks (server-state)
- Zustand stores (client-state)
- Models/mappers (shape conversion, domain computations)
- Type definitions (no `any`)

Does NOT include:
- JSX
- UI copy strings meant for the user
- Styling/layout decisions

### Business logic layer

Includes:
- Headless hooks (`useProductCard`, `useCart`, `useCheckoutWhatsApp`)
- Validation logic and orchestration
- User-facing messages **as keys/semantic states**, not styling

Does NOT include:
- JSX or CSS
- Direct Supabase calls (use services)

### Presentation layer

Includes:
- React components that render JSX
- Styling/layout
- Wiring `onClick` → callbacks returned by headless hooks

Does NOT include:
- Fetching data directly
- Business rules (stock checks, totals, validation)

## Project-specific constraints (must not be violated)

- **Spanish-first**: any user-visible strings must be Colombian Spanish (see `docs/standards/i18n-currency.md`)
- **Cart totals**: UI must not compute totals from cached prices; totals come from live pricing rules (constitution Article II)
- **Checkout**: “checkout” means WhatsApp link/message generation (constitution Article V)
- **No auth**: no user session logic in MVP (constitution Article IX)

## Patterns we use

### Pattern A: Headless hook + presentational component

- Headless hook returns:
  - `state` (semantic, not styled)
  - `handlers` (functions)
  - `derived values` (already formatted where appropriate, e.g., COP strings)
- Presentational component receives:
  - data props
  - handler props

### Pattern B: “Smart adapter” component (thin)

If needed, a thin adapter component can:
- call hooks (data + logic)
- choose a presentational variant (grid/list)
- pass props down

But it must stay thin and avoid accumulating business logic.

## Where specific concerns belong (quick decision list)

- **Supabase query / RPC** → Service (Data layer)
- **Map DB row → UI model** → Model (Data layer)
- **Cart “can checkout?” rules** → Headless hook (Logic layer)
- **WhatsApp message composition** → Service/Utility + Logic orchestration
- **Formatting COP** → Utility (Data/Utility layer) per `i18n-currency` standard
- **Glow styles / tokens** → `docs/standards/design-system.md` (UI layer details)

## Reference

For the longer guide and additional examples, see:
- `docs/arch/layers-arch-guide.md`


