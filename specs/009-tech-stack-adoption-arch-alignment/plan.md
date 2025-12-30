# Implementation Plan: Tech Stack Adoption + P0 Architecture Alignment

**Branch**: `009-tech-stack-adoption-arch-alignment` | **Date**: 2025-12-30 | **Spec**: `specs/009-tech-stack-adoption-arch-alignment/spec.md`

## Summary

Adopt a tighter MVP-allowed UI/tooling set and refactor the UI toward the documented layered architecture:

- Install and use: `clsx`, `lucide-react`, `sonner`
- Optional installs (only if/when we need them): `date-fns`, `react-lazy-load-image-component`, `framer-motion`
- Forms tooling (only if/when we introduce forms): `react-hook-form` + `@hookform/resolvers`
- P0 architecture alignment: move store-connected logic from `pages/` → `components/features/` and keep molecules props-first

## Constitution Check

*GATE: Must pass before implementation begins.*

This plan defers to the canonical constitutional checklist in:
- `specs/009-tech-stack-adoption-arch-alignment/spec.md` → **Constitutional Review (I–X)**

Enforcement:
- Task `T000` (in `tasks.md`) MUST be completed before implementation.

## Proposed Install Set (exact)

### Phase A — MVP UI utilities (recommended)

```bash
npm install clsx lucide-react sonner
```

### Phase A2 — Tailwind + shadcn/ui (UI system)

**Goal**: enable modern, consistent presentation refactors (tokens + components) without touching Data/State layers.

Planned installs (typical for Vite + shadcn):

```bash
# Tailwind
npm install -D tailwindcss postcss autoprefixer

# shadcn/ui base deps (exact set depends on chosen components)
npm install class-variance-authority tailwind-merge
```

Initialize shadcn (planned command; do not run during spec authoring):

```bash
npx shadcn@latest init
```

Notes:
- `shadcn/ui` is source-copied components (not a single package). The init step creates config + `src/components/ui/*`.
- We keep `clsx` even if shadcn uses `cn()` utilities; our code can standardize on a single helper.

#### Minimal shadcn/ui component set (P0)

To avoid scope creep, we start with a minimal, high-leverage set:

- `button`
- `card`
- `badge`
- `toast` (or `sonner` integration if using shadcn wrapper patterns)
- `separator` (optional)

Decision notes:
- Toast UX is owned by `sonner`; shadcn toast components are optional. If we generate shadcn toast, it must still use Spanish-first copy from `t()`.

## Generation Workflows (schema/types + UI assets) *(required for this spec)*

This spec introduces tooling that generates **assets**, but we keep “domain models” hand-written:

- **Generated assets (YES)**:
  - Supabase **DB TypeScript types** (schema-derived)
  - shadcn/ui **component source files** under `src/components/ui/*`
  - Tailwind config files
- **Generated domain models (NO)**:
  - `src/models/*` stays hand-written (mapping + business/data rules) to preserve clarity and avoid coupling to generator output.

### A) Supabase DB types generation (required for Type Safety)

Goal: keep `src/types/database.ts` aligned with migrations/RPC signatures.

Planned commands (choose one approach based on environment):

1) **Local Supabase (preferred in local dev/CI with Docker)**

```bash
supabase start
supabase gen types typescript --local > src/types/database.ts
```

2) **Remote project (if local Supabase isn’t used)**

```bash
supabase gen types typescript --project-id <PROJECT_REF> > src/types/database.ts
```

Notes:
- Exact `<PROJECT_REF>` is an environment detail; do not hardcode it into specs/migrations.
- This is the “data model generation” we want: DB schema → typed client surface.

### B) shadcn/ui generation (component assets)

shadcn generates/copies component source files into the repo.

Planned commands:

```bash
npx shadcn@latest init
npx shadcn@latest add button card badge
```

Optional (only if we decide to use the shadcn toast wrapper):

```bash
npx shadcn@latest add toast
```

### C) Tailwind config generation

Planned commands:

```bash
npx tailwindcss init -p
```

Then wire tokens in:
- `src/styles/index.css` (CSS variables + Tailwind directives)
- `tailwind.config.*` (theme → CSS variables mapping; see appendix)

### Phase B — Optional (only if needed)

```bash
npm install date-fns react-lazy-load-image-component framer-motion
```

### Phase C — Forms (only if/when we add forms)

```bash
npm install react-hook-form @hookform/resolvers
```

## High-Signal Architecture Target (P0)

We will align to `docs/standards/front-architecture.md`:

- **Pages** (`src/pages/*`): thin route shells only (params + layout + composition).
- **Features/Organisms** (`src/components/features/*`): store-connected UI, side effects, orchestration.
- **Molecules** (`src/components/molecules/*`): props-first, presentational.
- **Stores** (`src/stores/*`): state + optimistic updates + queue/sync, no JSX.
- **Hooks** (`src/hooks/*`): server-state hooks (React Query) and headless logic if needed.
- **Services** (`src/services/*`): Supabase RPC/queries only.

### Non-negotiable page rule (P0)

Pages MUST NOT:
- import `useCartStore` / `useProductStore` / `useBundleStore` to call actions
- call `useXStore.getState()` (especially inside event handlers)
- contain business rules like “block checkout if unavailable items”

Pages SHOULD:
- call *server-state hooks* for route-level data (React Query)
- pass `params` and `callbacks` into a feature component

## Alignment to `docs/arch/layers-arch-guide.md` (3-layer)

This repo will follow the 3-layer model (Presentation / Business Logic / Data) with a practical mapping:

### Mapping (repo → layers)

- **Data layer**
  - `src/services/*` (Supabase boundaries)
  - `src/stores/*` (Zustand client state)
  - `src/hooks/use*.ts` (React Query server-state hooks)
  - `src/models/*` (data transformations)
  - `src/types/*`
- **Business logic layer**
  - `src/components/features/*` (organisms: store-connected, orchestration)
  - (optional later) `src/hooks/business/*` (headless hooks for reusable logic)
- **Presentation layer**
  - `src/pages/*` (thin route shells)
  - `src/components/molecules/*` and `src/components/atoms/*` (props-first UI)

### Guardrails (implementation gates)

- No Supabase calls in `src/pages/*` or `src/components/*` (except via services/hooks).
- No React Query hooks inside molecules/atoms.
- No store connections in molecules by default (exceptions must be documented; prefer features).

## Alignment to `docs/arch/front-arch.md` (5-layer + hierarchy)

We comply with:

### 5-layer mapping (repo → layers)

- **Presentation**: `src/pages/*`, `src/components/*`
- **State**: `src/stores/*`
- **Service**: `src/services/*`
- **Model**: `src/models/*`
- **Utility**: `src/utils/*`, `src/i18n/*`

### Component hierarchy rules (repo → hierarchy)

- **Pages**: should compose features; minimal state reads; no business logic.
- **Organisms/Features** (`components/features/*`): store-connected sections and orchestration.
- **Molecules** (`components/molecules/*`): props-only presentational composites.
- **Atoms** (`components/atoms/*`): primitives.

### Explicit “grep-able” compliance checks

When implementing this plan, validate:

- `src/pages/*` contains **no**:
  - `useCartStore.getState()` or any `use*Store.getState()`
  - `supabase.` usage
  - `alert(`

## File-by-file Change Plan (concrete)

This section is intentionally explicit so implementation is mechanical.

### 0) Add Toast Infrastructure (Sonner)

#### New dependency
- `sonner`

#### Files to modify

1) `src/App.tsx`
   - Add a single global toaster mount.
   - **No per-page toaster**.

Expected code to add (example):

```tsx
import { Toaster } from "sonner";

export function App() {
  return (
    <>
      {/* existing router/layout */}
      <Toaster richColors position="top-center" />
    </>
  );
}
```

#### Files to optionally add

2) `src/utils/toast.ts` (optional)
   - A small wrapper to standardize Spanish defaults.
   - Avoid sprinkling `toast.*` options everywhere.

Example:

```ts
import { toast } from "sonner";

export function toastError(message: string) {
  toast.error(message);
}
```

### 1) Cart → `CartFeature` (P0)

#### Files to create

1) `src/components/features/cart/CartFeature.tsx`

Responsibilities (must move out of `src/pages/Cart.tsx`):
- `useCartStore` subscriptions (`syncing`, `syncError`, `isOnline`, actions)
- `initializeCart()` effect
- Render of sync status UI, unavailable items warning, line items list, total section
- Checkout click handler logic (blocking conditions)

Inputs (props):
- none required initially (it can read everything from hooks/stores)

Outputs:
- renders the full cart screen UI (what `Cart.tsx` renders today)

#### Files to modify

2) `src/pages/Cart.tsx`
- Replace body with a thin wrapper:

```tsx
import { CartFeature } from "@/components/features/cart/CartFeature";

export function Cart() {
  return <CartFeature />;
}
```

#### Toast replacement (required)

Replace:
- `alert(t("cart.unavailableItemsBlock"))`

With:
- `toast.warning(t("cart.unavailableItemsBlock"))`

Notes:
- All user-facing copy must remain `t(...)` keys (Spanish-first).

### 2) Public Cart → `PublicCartFeature` (P0)

#### Files to create

1) `src/components/features/cart/PublicCartFeature.tsx`

Responsibilities to move out of `src/pages/PublicCart.tsx`:
- rendering of loading/error/not-found states
- mapping of cart lines + totals UI
- checkout blocking behavior

Inputs (props):
- `shortId: string | undefined` (from route param)

Expected signature:

```tsx
export function PublicCartFeature({ shortId }: { shortId: string | undefined }) {
  // uses usePublicCart(shortId)
}
```

#### Files to modify

2) `src/pages/PublicCart.tsx`
- Keep only param extraction + composition:

```tsx
import { useParams } from "react-router-dom";
import { PublicCartFeature } from "@/components/features/cart/PublicCartFeature";

export function PublicCart() {
  const { shortId } = useParams<{ shortId: string }>();
  return <PublicCartFeature shortId={shortId} />;
}
```

#### Toast replacement (required)

Replace checkout-block `alert()` with toast.

### 3) Product Detail → `ProductDetailFeature` (P0)

#### Why this is a P0 violation today

`src/pages/ProductDetail.tsx` calls `useCartStore.getState().addItem(...)`.
This couples the page to state actions and encourages business logic creep.

#### Files to create

1) `src/components/features/catalog/ProductDetailFeature.tsx`

Inputs:
- `productId: string | undefined` (from route param)

Responsibilities:
- use `useProduct(productId)` for server-state
- render the product detail screen UI
- wire “Agregar al carrito” to store action via `useCartStore((s) => s.addItem)`
  - (or via a tiny headless hook later)

#### Files to modify

2) `src/pages/ProductDetail.tsx`
- Become thin wrapper:

```tsx
import { useParams } from "react-router-dom";
import { ProductDetailFeature } from "@/components/features/catalog/ProductDetailFeature";

export function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  return <ProductDetailFeature productId={id} />;
}
```

### 4) Bundle Detail → `BundleDetailFeature` (P0)

#### Why this is a P0 violation today

`src/pages/BundleDetail.tsx` calls `useCartStore.getState().addItem(...)`.

#### Files to create

1) `src/components/features/bundles/BundleDetailFeature.tsx`

Inputs:
- `bundleId: string | undefined`

Responsibilities:
- use `useBundle(bundleId)` for server-state
- render bundle + composition UI
- wire “Agregar paquete al carrito” to store action via subscription

#### Files to modify

2) `src/pages/BundleDetail.tsx`
- Become thin wrapper.

## Styling Plan (deferred but recommended)

We will not do a full design refactor in the same PR as the P0 architectural move,
but we should follow up with:

## Presentation/Styling Alignment Plan (captured now so later UI work doesn’t touch Data/State)

This section turns `docs/standards/design-system.md` into implementation-ready guidance.

### 1) Token source of truth (global CSS variables)

Create/extend:
- `src/styles/index.css`

Add CSS variables (minimum):
- `--color-primary: #2d1b4e;`
- `--color-accent: #4ecdc4;`
- `--surface-0`, `--surface-1` (dark surfaces)
- `--text-0`, `--text-1` (accessible text)
- `--glow-accent` (cyan-tinted shadow)
- radii + spacing tokens (baseline for 375px)

**Why**: once tokens exist, UI updates become class/CSS-only changes.

### 1b) Tailwind theme wiring (tokens → Tailwind)

When Tailwind is added:
- Define CSS variables in `src/styles/index.css` (already planned).
- Configure Tailwind to reference those variables for `colors`, `borderRadius`, etc.
- Keep the design-system hex values as the source of truth (variables derive from exact hex).

Expected config files to add/update:
- `tailwind.config.ts` (or `.js`)
- `postcss.config.js`
- `src/styles/index.css` must include:
  - `@tailwind base;`
  - `@tailwind components;`
  - `@tailwind utilities;`

#### Tailwind token mapping (appendix)

This mapping is intentionally explicit so presentation refactors are stable:

- `colors.primary` → `var(--color-primary)` (must resolve to `#2d1b4e`)
- `colors.accent` → `var(--color-accent)` (must resolve to `#4ecdc4`)
- `colors.background` → `var(--surface-0)`
- `colors.foreground` → `var(--text-0)`
- `colors.muted` → `var(--surface-1)`
- `colors.border` → `var(--border)`
- `colors.ring` → `var(--ring)`
- `borderRadius.lg` → `var(--radius-lg)`

### 1c) shadcn/ui structure (where code will live)

Expected files/folders:
- `src/components/ui/*` (copied components)
- `src/lib/utils.ts` (commonly provides `cn()` helper using `clsx` + `tailwind-merge`)

Policy:
- shadcn/ui components remain presentational primitives
- Feature components (`src/components/features/*`) compose primitives + connect to stores/hooks

### 2) Styling strategy decision (choose once)

We pick one for the refactor:

- **Option A (simplest)**: global classes in `src/styles/index.css` + `clsx`
  - Pro: fastest, minimal tooling
  - Con: can grow messy if not disciplined
- **Option B (scoped)**: CSS Modules per feature (`*.module.css`) + `clsx`
  - Pro: prevents CSS bleed, scales better
  - Con: slightly more files

### 3) Presentation refactor pattern (no data refactor required)

For each feature/page UI:
- Replace inline styles with classnames
- Use `clsx` for conditional states:
  - availability (`isAvailable`)
  - disabled buttons
  - offline/sync banners
- Keep all business rules unchanged (they stay in feature/store)

**Explicit boundary**: do not change services/stores/models to “support styling”.

### 4) Glow + focus (accessibility + aesthetic)

Define reusable classes:
- `.interactive` base
- `.interactive:focus-visible` focus ring
- `.interactive:hover` glow
- `.buttonPrimary`, `.card`, `.banner`, etc.

### 5) Category colors rule

If we add category colors later:
- only for accents (chips/borders/icons)
- never for page backgrounds

## Optional Libraries (gated by need)

- `date-fns`: only if we start displaying dates (`expires_at`) in user-visible UI.
- `react-lazy-load-image-component`: only if we need blur placeholders or better UX beyond native `loading="lazy"`.
- `framer-motion`: only if we introduce motion that remains performant on mobile.

### Target structure (after P0)

```text
src/
  pages/                       # thin route shells
  components/
    features/                  # organisms (store-connected)
      cart/
      catalog/
      bundles/
    molecules/                 # props-first presentational
    atoms/
```

### Specific refactors (summary)

- **Cart**
  - Create `src/components/features/cart/CartFeature.tsx` and move store subscriptions + offline status UI + handlers out of `src/pages/Cart.tsx`
  - Replace `alert()` blocks with `sonner` toast
- **Public cart**
  - Create `src/components/features/cart/PublicCartFeature.tsx` and move rendering logic out of `src/pages/PublicCart.tsx`
  - Replace `alert()` blocks with toast
- **Product detail**
  - Create `src/components/features/catalog/ProductDetailFeature.tsx`
  - Remove `useCartStore.getState()` usage from `src/pages/ProductDetail.tsx`
- **Bundle detail**
  - Create `src/components/features/bundles/BundleDetailFeature.tsx`
  - Remove `useCartStore.getState()` usage from `src/pages/BundleDetail.tsx`

## Rollout Strategy (low-risk)

- Start with **Cart** and **PublicCart** (highest business risk, most UI logic)
- Keep behavior identical while moving code (pure refactor)
- Add toasts only after the refactor compiles
- Then refactor ProductDetail/BundleDetail


