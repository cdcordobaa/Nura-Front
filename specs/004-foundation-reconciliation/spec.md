# Feature Specification: Foundation Reconciliation (Standards Alignment)

**Feature Branch**: `004-foundation-reconciliation`  
**Created**: 2025-12-30  
**Status**: Draft  
**Input**: User description: "Intermediary spec after 003 to reconcile missing foundation items vs standards."

## Context

Specs 001–003 establish DB-first schema and a first catalog feature, but we need an explicit **alignment gate** to ensure the repository matches:

- Constitution articles (especially I, VI, VII, X)
- `docs/standards/front-architecture.md` (layering + store rules)
- `docs/standards/separation-of-concerns.md`
- `docs/standards/tech-stack.md`
- `docs/standards/performance.md`

This spec is intentionally “meta”: it does not add a user-facing feature; it ensures the foundation is correct before moving to cart and checkout features.

## Standards Snapshot (Executed)

This section is the **result of executing the Phase 1 standards analysis** for this repository.

### Architecture (Layered, required)

Source: `docs/standards/front-architecture.md`

- We MUST structure the app using the 5 layers:
  - Presentation (pages + components)
  - State (Zustand stores)
  - Service (Supabase / integrations)
  - Model (mappers + business rules)
  - Utility (pure helpers)
- Store connection rule:
  - Default: only “Organisms” connect to stores; keep pages thin.
- Domain-driven stores (MVP):
  - `useProductStore`, `useCartStore`, `useBundleStore` (optional), `useUIStore`

### Separation of concerns (required)

Source: `docs/standards/separation-of-concerns.md`

- Presentation MUST NOT:
  - fetch directly from Supabase
  - implement business rules (stock checks, totals, validation)
- Business logic lives in headless hooks; data access in services; mapping in models.

### Tech stack (required/recommended)

Source: `docs/standards/tech-stack.md`

- Required: React + TypeScript + Supabase + **Zustand**
- Recommended:
  - React Query for catalog server-state caching
  - Zod for validation at boundaries
- Explicitly NOT allowed in MVP:
  - `@supabase/auth-helpers-*`, `@supabase/auth-ui-*`
  - `stripe*`, `@stripe/*`

### State management (required)

Source: `docs/standards/state-management.md`

- Zustand store is the UI source of truth.
- Mutations must be durable:
  - optimistic local update
  - sync to Supabase
  - offline queue + retry (for cart spec)

### Language & currency (required)

Source: `docs/standards/i18n-currency.md`

- All user-facing UX copy MUST be Colombian Spanish (Article X).
- Currency: display COP using `es-CO`, no decimals.

### Performance (required gate)

Source: `docs/standards/performance.md`

- Lighthouse mobile ≥ 90 before deployment.
- Verify main flows at 375px.

### English docs policy (repo convention)

To reduce ambiguity, we adopt this policy:

- Specs/plans/tasks may be written in **English**
- User-facing UX strings must remain **Colombian Spanish** (Article X)

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Project foundation matches standards (Priority: P1)

As a developer, I want the repo foundation (deps, folder structure, and architectural rules) to match the standards so new features can be implemented consistently.

**Why this priority**: Prevents architecture drift and rework, especially before cart state + sync complexity.

**Independent Test**: Run a standards checklist: required dependencies are present, folder structure matches layers, and specs enforce the layering rules.

**Acceptance Scenarios**:

1. **Given** the repo, **When** I check dependencies, **Then** Zustand and React Query are present as required/recommended by `docs/standards/tech-stack.md`.
2. **Given** the repo, **When** I check structure, **Then** `src/pages`, `src/components`, `src/stores`, `src/services`, `src/models`, and `src/utils` exist per `docs/standards/front-architecture.md`.
3. **Given** the specs, **When** I read feature tasks, **Then** they enforce the layer rules (pages don’t do fetching; stores/services/models/utilities are used appropriately).

---

### Edge Cases

- Existing implementation may not fully match standards yet; this spec should capture the gaps as tasks (unchecked) rather than silently assuming compliance.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The project MUST follow the layered architecture (Presentation → State → Service → Model → Utility) as defined in `docs/standards/front-architecture.md`.
- **FR-002**: State management MUST be standardized on Zustand for client state (Article VII) and present as a dependency (per `docs/standards/tech-stack.md`).
- **FR-003**: Product catalog server-state SHOULD use React Query (per `docs/standards/tech-stack.md`) once implemented (no duplicate caching layers).
- **FR-004**: Separation-of-concerns MUST be enforced: presentation components do not do direct data fetching or business rules (per `docs/standards/separation-of-concerns.md`).
- **FR-005**: Spanish-first UX MUST be enforced via i18n (Article X) without hardcoded English UI strings.

### Key Entities *(include if feature involves data)*

- **Standards checklist**: a repeatable list of validations for repo-wide foundation.
- **Architecture gates**: explicit “blockers” that must be satisfied before implementing higher-risk features.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Specs 002–003–005+ explicitly reference the standards they must follow.
- **SC-002**: The repo contains the required layer directories and the dependencies required by standards.
- **SC-003**: Cart features do not begin until these foundation gaps are resolved (documented in tasks).


