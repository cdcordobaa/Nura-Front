---

description: "Tasks for adopting MVP-allowed UI libraries + P0 architecture alignment"
---

# Tasks: Tech Stack Adoption + P0 Architecture Alignment

**Input**: `specs/009-tech-stack-adoption-arch-alignment/spec.md`, `specs/009-tech-stack-adoption-arch-alignment/plan.md`

## Phase -1 — Constitutional review gate (must pass)

- [ ] T000 Complete constitutional checklist for this spec (`speckit.constitution`)
  - DoD: all applicable articles are explicitly checked and any N/A is justified

## Phase 0 — Install set (MVP utilities)

- [ ] T001 Install `clsx`, `lucide-react`, `sonner`
- [ ] T002 Add a minimal `Toaster` mount at app root (single place)
  - Target file: `src/App.tsx`
  - DoD: toaster renders once, no duplicate mounts in pages/components
  - DoD: grep check: only one `Toaster` import/use exists across `src/`
- [ ] T003 (Optional) Add `src/utils/toast.ts` wrapper
  - DoD: common toast patterns (error/warn/success) live in one place

## Phase 0a — Tailwind + shadcn/ui setup (Presentation foundation)

- [ ] T004 Add Tailwind CSS (Vite)
  - Install dev deps: `tailwindcss`, `postcss`, `autoprefixer`
  - Add config: `tailwind.config.ts` (or `.js`)
  - Add config: `postcss.config.js`
  - Update `src/styles/index.css` with Tailwind directives
  - DoD: app renders with Tailwind utilities available; no runtime errors
- [ ] T004a Initialize shadcn/ui
  - Run: `npx shadcn@latest init`
  - Ensure `src/components/ui/*` is the target for generated components
  - Ensure `src/lib/utils.ts` exists with `cn()` helper (clsx + tailwind-merge)
  - DoD: a sample shadcn component can be imported from `src/components/ui/*`
  - DoD: minimal component set exists (P0): Button/Card/Badge (and optional Toast wrapper)
- [ ] T004b Wire design tokens to Tailwind
  - DoD: Tailwind theme references CSS variables for primary/accent colors
  - DoD: primary purple `#2d1b4e` and primary cyan `#4ecdc4` are the actual token values

## Phase 0b — Architecture compliance gates (docs/arch alignment)

- [ ] T005 Add compliance checks to the PR checklist (manual/grep-based)
  - DoD: we can mechanically validate:
    - no `alert(` in `src/`
    - no `supabase.` in `src/pages/`
    - no `use*Store.getState()` in `src/pages/`
- [ ] T005a Add layer-boundary greps beyond pages
  - DoD: we can mechanically validate:
    - no `supabase.` in `src/components/` (features/molecules/atoms)
    - no `useQuery(` / `useMutation(` in `src/components/molecules/` or `src/components/atoms/`
    - no Tailwind class strings in `src/services/`, `src/stores/`, `src/models/`
- [ ] T005b Add “no any” / type-safety gate
  - DoD: grep check passes: no `: any` or `as any` added in `src/`
- [ ] T005c Add dependency ban gate (MVP)
  - DoD: no auth helper packages: `@supabase/auth-helpers-*`, `@supabase/auth-ui-*`
  - DoD: no payment SDKs: `stripe*`, `@stripe/*`, PayPal SDKs
- [ ] T006 Add explicit “layer mapping” notes to the feature README/spec (already in plan)
  - DoD: plan documents how repo folders map to 3-layer and 5-layer guides

## Phase 0c — Generated assets (schema/types + UI)

- [ ] T007 Add Supabase CLI + type generation workflow
  - DoD: `supabase` CLI requirement is explicit (dev dependency OR documented external requirement)
  - DoD: documented command generates `src/types/database.ts`
  - DoD: `src/types/database.ts` matches latest migrations/RPC signatures
- [ ] T008 Add shadcn/ui generation workflow
  - DoD: `components.json` (or equivalent) exists and targets `src/components/ui/*`
  - DoD: minimal generated components exist: Button/Card/Badge
  - DoD: `src/lib/utils.ts` exists with `cn()` helper (clsx + tailwind-merge)
- [ ] T009 Add Tailwind init workflow
  - DoD: `tailwind.config.*` and `postcss.config.*` exist
  - DoD: Tailwind directives exist in `src/styles/index.css`

## Phase 1 — P0 architecture alignment (Pages → Features)

### Cart
- [ ] T010 Create `src/components/features/cart/CartFeature.tsx` (store-connected)
  - Move from page: store subscriptions, `initializeCart()` effect, offline/sync banner, checkout-block logic
  - DoD: `CartFeature` renders exactly what `Cart` rendered before (no behavior changes)
- [ ] T011 Make `src/pages/Cart.tsx` a thin wrapper rendering `<CartFeature />`
  - DoD: `Cart.tsx` no longer imports `useCartStore`
- [ ] T012 Replace `alert()` with toast for checkout-block scenarios
  - DoD: no `alert(` usage remains in cart flows

### Public cart
- [ ] T020 Create `src/components/features/cart/PublicCartFeature.tsx`
  - Input prop: `shortId: string | undefined`
  - DoD: feature owns loading/error/not-found UI
- [ ] T021 Make `src/pages/PublicCart.tsx` a thin wrapper rendering `<PublicCartFeature />`
  - DoD: `PublicCart.tsx` only reads route params + renders the feature
- [ ] T022 Replace `alert()` with toast for checkout-block scenarios
  - DoD: no `alert(` usage remains in public cart flows

### Product detail
- [ ] T030 Create `src/components/features/catalog/ProductDetailFeature.tsx`
  - Input prop: `productId: string | undefined`
  - DoD: add-to-cart uses store subscription, not `useCartStore.getState()` from the page
- [ ] T031 Make `src/pages/ProductDetail.tsx` thin and remove `useCartStore.getState()` from the page layer
  - DoD: page only reads params and renders `<ProductDetailFeature />`

### Bundle detail
- [ ] T040 Create `src/components/features/bundles/BundleDetailFeature.tsx`
  - Input prop: `bundleId: string | undefined`
  - DoD: add-to-cart uses store subscription, not `useCartStore.getState()` from the page
- [ ] T041 Make `src/pages/BundleDetail.tsx` thin and remove `useCartStore.getState()` from the page layer
  - DoD: page only reads params and renders `<BundleDetailFeature />`

## Phase 2 — Styling & design-system alignment (recommended follow-up)

- [ ] T050 Introduce tokenized styles (CSS variables/classes) for `#2d1b4e` + `#4ecdc4`
  - Target file: `src/styles/index.css`
  - DoD: tokens exist as CSS variables; no UI relies on hardcoded hex values
- [ ] T050a Decide styling approach for the refactor:
  - Option A: global CSS variables in `src/styles/index.css` + plain classnames
  - Option B: CSS modules per feature (`*.module.css`) + `clsx`
- [ ] T051 Replace inline styles in refactored features with classes + `clsx`
- [ ] T052 Add consistent hover/focus “glow” and keyboard focus-visible states
  - DoD: interactive elements have visible focus and subtle cyan glow (per design system)
  - DoD: verify 375px baseline layouts

## Phase 3 — Optional library adoption (only if needed)

- [ ] T060 If needed, install `date-fns` and migrate any user-visible date formatting to a single utility
- [ ] T061 If needed, install `react-lazy-load-image-component` for heavy image pages (keep native lazy by default)
- [ ] T062 If needed, add minimal `framer-motion` for lightweight transitions (measure impact)

## Phase 4 — Testing (protect business risk)

- [ ] T070 Add tests for WhatsApp message/link generation (Spanish + URL encoding)
- [ ] T071 Add tests for cart availability blocking (no checkout if `is_available=false`)

## Phase 5 — Performance gate (constitution)

- [ ] T080 Verify Lighthouse mobile ≥ 90 before deploy
  - DoD: record evidence (score + date) in PR/notes


