---

description: "Tasks to reconcile repo foundation with docs/standards/* before proceeding to cart"
---

# Tasks: Foundation Reconciliation (Standards Alignment)

**Input**: Design documents from `/specs/004-foundation-reconciliation/`  
**Prerequisites**: plan.md (required), spec.md (required for user stories)

## Progress Tracking (Required)

- `tasks.md` is the canonical progress tracker for the feature.
- When a task is completed, update its checkbox to `- [x]` immediately.

## Format: `- [ ] T### [P?] Description with file path`

- **[P]**: Can run in parallel (different files, no dependencies)
- This spec is “meta”; story labels are not used.

## Path Conventions

- Frontend source: `src/`
- Standards: `docs/standards/`
- Specs: `specs/`

---

## Phase 1: Standards-Derived Checklist (Docs-only, canonical)

- [x] T001 Add a “Standards Snapshot” section to `specs/004-foundation-reconciliation/spec.md` capturing the non-negotiable rules from:
  - `docs/standards/front-architecture.md`
  - `docs/standards/separation-of-concerns.md`
  - `docs/standards/tech-stack.md`
  - `docs/standards/state-management.md`
  - `docs/standards/performance.md`
  - `docs/standards/i18n-currency.md`
- [x] T002 Update these specs/plans/tasks to explicitly reference the standards they must follow (docs-only changes):
  - `specs/002-frontend-project-scaffold/plan.md` and `specs/002-frontend-project-scaffold/tasks.md`
  - `specs/003-product-catalog/spec.md`, `specs/003-product-catalog/plan.md`, `specs/003-product-catalog/tasks.md`
  - `specs/005-cart-mvp-sync/spec.md`, `specs/005-cart-mvp-sync/plan.md`, `specs/005-cart-mvp-sync/tasks.md`
  - `specs/006-public-cart-whatsapp-checkout/spec.md`, `specs/006-public-cart-whatsapp-checkout/plan.md`, `specs/006-public-cart-whatsapp-checkout/tasks.md`
  - `specs/007-bundles-ui/spec.md`, `specs/007-bundles-ui/plan.md`, `specs/007-bundles-ui/tasks.md`
  - `specs/008-i18n-strings/spec.md`, `specs/008-i18n-strings/plan.md`, `specs/008-i18n-strings/tasks.md`

**Checkpoint**: Specs explicitly cite standards and enforce the layered architecture in writing.

---

## Phase 2: Dependency Alignment (Implementation tasks — required by standards)

- [x] T010 Add Zustand dependency (required) to `package.json` (see `docs/standards/tech-stack.md`)
- [x] T011 Add React Query dependency (recommended for catalog) to `package.json` (see `docs/standards/tech-stack.md`)
- [x] T012 Verify prohibited MVP dependencies are NOT present in `package.json`:
  - `@supabase/auth-helpers-*`, `@supabase/auth-ui-*`
  - `stripe*`, `@stripe/*`

**Checkpoint**: Tech stack matches standards.

---

## Phase 3: Architecture Alignment (Implementation tasks — required by standards)

- [x] T020 Ensure required layer directories exist (create or keep placeholders):
  - `src/pages/`
  - `src/components/`
  - `src/stores/`
  - `src/services/`
  - `src/models/`
  - `src/utils/`
- [x] T021 Create standardized store entry points (placeholders are fine; implementations happen in feature specs):
  - `src/stores/useProductStore.ts`
  - `src/stores/useCartStore.ts`
  - `src/stores/useUIStore.ts`
  - (optional) `src/stores/useBundleStore.ts`
- [x] T022 Add a "Layer Rules" section to `README.md` that links to:
  - `docs/standards/front-architecture.md`
  - `docs/standards/separation-of-concerns.md`

**Checkpoint**: Architecture entry points and directory layers exist and are documented.

---

## Phase 4: Spanish-first Gate (Docs + guardrails)

- [x] T030 Ensure i18n guidance is explicit in specs: user-visible UI strings must be Colombian Spanish and sourced via `t()` from `src/i18n/` (Article X; see `docs/standards/i18n-currency.md`)
- [x] T031 Document the "English docs policy" in `specs/004-foundation-reconciliation/spec.md`:
  - specs/plans/tasks may be written in English
  - user-facing UX strings must remain Colombian Spanish

---

## Phase 5: Performance Gate (Standards requirement)

- [x] T040 Add a repeatable Lighthouse validation note to `README.md`:
  - target ≥ 90 mobile
  - verify key flows on 375px viewport
  - reference `docs/standards/performance.md`

**Checkpoint**: Foundation is standards-aligned and future specs are unblocked.


