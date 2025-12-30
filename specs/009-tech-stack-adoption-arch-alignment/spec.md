# Feature Specification: Tech Stack Adoption + P0 Architecture Alignment

**Feature Branch**: `009-tech-stack-adoption-arch-alignment`  
**Created**: 2025-12-30  
**Status**: Draft  
**Input**: "Adopt most recommended MVP-allowed libraries and add a P0 plan to align implementation to our architecture guidelines."

## Scope & Sources of Truth

- **Primary**: `docs/standards/tech-stack.md`, `docs/standards/front-architecture.md`, `docs/standards/separation-of-concerns.md`, `docs/standards/design-system.md`
- **Secondary (idea library)**: `docs/arch/tech-stack.md` (not binding if it conflicts with constitution/standards)
- **Additional alignment targets (general guides)**:
  - `docs/arch/layers-arch-guide.md` (3-layer: Data / Business Logic / Presentation)
  - `docs/arch/front-arch.md` (5-layer + component hierarchy guidance)

## Constitutional Review *(mandatory gate)*

This spec MUST comply with `speckit.constitution` before implementation.

Checklist (mark as implementation proceeds):

- [ ] **Article I (Database-first)**: N/A (no new DB schema in this spec)
- [ ] **Article II (Cart live pricing)**: Must remain true; UI refactors must not reintroduce stale-price totals
- [ ] **Article III (Bundles as single item)**: Must remain true; bundle cart logic must remain single-line
- [ ] **Article IV (Mobile-first performance)**: Required — adding Tailwind/shadcn must not regress Lighthouse mobile < 90
- [ ] **Article V (WhatsApp checkout only)**: Required — do not add payment flows; checkout remains WA link generation
- [ ] **Article VI (Type safety)**: Required — no `any`, typed boundaries, Zod for runtime validation where needed
- [ ] **Article VII (State management)**: Required — Zustand cart persistence + sync remains intact
- [ ] **Article VIII (Design system)**: Required — tokens/glow/focus/typography align to `docs/standards/design-system.md`
- [ ] **Article IX (No auth in MVP)**: Required — do not add auth helpers/UI libs
- [ ] **Article X (Spanish-first)**: Required — no English user-facing strings (toasts must be Spanish via `t()`)

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Developer experience & consistency (Priority: P0)

Como desarrollador, quiero usar utilidades estándar (clases condicionales, iconos, toasts, etc.) para evitar patrones inconsistentes (inline styles, `alert()`, íconos ad-hoc) y mantener el UI fácil de evolucionar.

**Independent Test**:
- Reemplazar un `alert()` de checkout bloqueado por un toast consistente (Spanish-first).
- Migrar un componente con inline styles a clases reutilizables con tokens.

**Acceptance Scenarios**:
1. **Given** una acción falla (ej. carrito con ítems no disponibles), **When** el usuario intenta finalizar, **Then** se muestra un toast en español (no `alert()`).
2. **Given** un componente requiere clases condicionales, **When** se usa `clsx`, **Then** no se construyen strings manualmente y el estilo queda legible.

---

### User Story 2 — P0: Pages thin, features smart (Priority: P0)

Como desarrollador, quiero que las páginas sean “contenedores del router” y que la lógica conectada a stores viva en `components/features/*` para seguir el estándar y facilitar pruebas/refactors.

**Independent Test**: `src/pages/Cart.tsx` no importa `useCartStore` ni llama `useCartStore.getState()`; la lógica vive en un feature component.

**Acceptance Scenarios**:
1. **Given** la ruta `/cart`, **When** renderiza, **Then** el page compone un feature component (organism) y no contiene reglas de negocio (offline, bloqueo de checkout, etc.).
2. **Given** el detalle de producto/bundle, **When** el usuario agrega al carrito, **Then** la acción del store ocurre en el feature component, no en el page.

## Requirements *(mandatory)*

### Functional Requirements — Layered Architecture Compliance (explicit)

These requirements ensure we comply with:
- `docs/arch/layers-arch-guide.md` (3-layer separation)
- `docs/arch/front-arch.md` (5-layer pattern + pages/organisms/molecules/atoms)

#### 3-layer compliance (Data / Business Logic / Presentation)

- **FR-020 (Data layer purity)**:
  - Supabase access MUST be in `src/services/*` only.
  - Server-state caching MUST be in React Query hooks (`src/hooks/use*`).
  - Stores MUST be in `src/stores/*` and contain **no JSX**.
- **FR-021 (Business logic isolation)**:
  - Business rules (e.g. “can checkout?”, “block unavailable items”, “offline behavior messaging state”) MUST live in **feature components** or **headless hooks** (no RPC calls inside components).
  - Business logic MUST NOT be embedded in presentational molecules.
- **FR-022 (Presentation purity)**:
  - Presentational components (molecules/atoms) MUST NOT fetch data (no React Query hooks inside them) and MUST NOT call Supabase directly.

#### 5-layer compliance (Presentation / State / Service / Model / Utility)

- **FR-030 (Layer boundaries)**:
  - **Presentation** (`pages/`, `components/`): no Supabase calls; subscribe to stores only in features/organisms.
  - **State** (`stores/`): may call services; owns optimistic updates + queue; no formatting tied to UI layout.
  - **Service** (`services/`): Supabase RPC/queries only, return typed results; no JSX.
  - **Model** (`models/`): map DB → domain/UI models; avoid introducing UI styling decisions.
  - **Utility** (`utils/`): pure helpers (money formatting, WhatsApp URL building, ids).

#### Decision: “Formatting for display”

`docs/arch/layers-arch-guide.md` discourages display formatting in the Data layer.
For this repo we adopt a constrained rule aligned with our standards:

- **FR-040 (Display formatting rule)**:
  - Formatting functions (e.g. COP formatting) MUST live in **Utility** (`src/utils/*`).
  - **Allowed**: models MAY include preformatted display fields like `priceDisplay` **only if** they are produced via Utility functions (no `Intl.NumberFormat` duplicated).
  - **Not allowed**: models/stores must not encode style decisions (colors, typography, layout).

### Functional Requirements — Presentation/Styling Contract (so UI can evolve without data refactors)

These requirements explicitly capture styling guidance so we can iterate on the Presentation layer independently.
Source: `docs/standards/design-system.md` + architecture boundaries above.

- **FR-050 (Design tokens)**:
  - Primary purple MUST be `#2d1b4e`
  - Primary cyan MUST be `#4ecdc4`
  - Category colors are accents only (borders/chips/icons), not page backgrounds
- **FR-051 (Interaction / glow / focus)**:
  - Interactive components MUST have a subtle cyan-tinted glow on hover/press/focus
  - Focus states MUST be visible (keyboard + mobile)
- **FR-052 (Mobile baseline)**:
  - Presentation changes MUST be verified at 375px baseline layout
- **FR-053 (Styling boundaries)**:
  - Styling/layout decisions MUST live in Presentation components + CSS (not in stores/services/models)
  - Models/stores MUST NOT return styling values (e.g. colors, class names, pixel sizes)
- **FR-054 (Refactor safety)**:
  - Presentation refactors (CSS/classnames/components) MUST NOT require changing:
    - Supabase services (`src/services/*`)
    - Stores (`src/stores/*`)
    - Models (`src/models/*`)
    - RPC/query contracts
  - Exception: adding new purely-presentational props or splitting components is allowed.

### Functional Requirements — Libraries (MVP-allowed)

- **FR-001**: Repo SHOULD adopt the following MVP-allowed libraries (per `docs/standards/tech-stack.md`):
  - `clsx` (classnames)
  - `lucide-react` (icons)
  - `sonner` (toasts)
  - `tailwindcss` (utility-first styling)
  - `shadcn/ui` (component primitives built on Radix + Tailwind conventions)
  - `date-fns` (optional; only if needed)
  - `react-lazy-load-image-component` (optional; only if needed beyond `loading="lazy"`)
  - `framer-motion` (optional; only if needed, performance-first)
- **FR-002**: Repo MAY include form tooling only if/when we add forms:
  - `react-hook-form` + `@hookform/resolvers` (paired with existing `zod`)
  - Note: MVP does not require forms (WhatsApp checkout only)

### Functional Requirements — Tailwind + shadcn/ui usage (explicit)

- **FR-060 (Tailwind scope)**:
  - Tailwind MUST be used only in the Presentation layer (pages/features/components).
  - Tailwind MUST NOT be used inside `src/services/*`, `src/stores/*`, `src/models/*`.
- **FR-061 (Design tokens via CSS variables)**:
  - Tailwind theme MUST be wired to CSS variables so it matches `docs/standards/design-system.md`.
  - Primary colors MUST remain exact: `#2d1b4e` (purple), `#4ecdc4` (cyan).
- **FR-062 (shadcn/ui component policy)**:
  - shadcn components MUST live under `src/components/ui/*`.
  - Feature components may compose shadcn UI primitives (Button, Card, Badge, Toast, etc).
  - Do not fork business logic into UI primitives; UI primitives remain presentational.
- **FR-063 (Zod usage)**:
  - `zod` MUST be used for runtime validation at boundaries (URL params, localStorage payloads, Supabase responses where needed).
  - If forms are introduced later, Zod MUST be the single source of schema truth (form validation + parsing).
  - MVP note: WhatsApp checkout does not require forms; Zod still applies to boundary validation.

#### Concrete boundary list (P0/P1)

When implementing, prioritize Zod validation for:
- **URL params**: `shortId`, `productId`, `bundleId` (shape/emptiness constraints)
- **Persisted localStorage**: cart store persistence payload (`nura-cart-store`)
- **Supabase RPC rows** (as needed): cart public rows and metadata shape (defensive parsing)

### Functional Requirements — P0 Architecture Alignment

- **FR-010**: Pages in `src/pages/*` MUST remain thin:
  - Orchestrate layout + route params only
  - Compose feature components (organisms) from `src/components/features/*`
  - Avoid calling stores directly (especially `useXStore.getState()` inside pages)
- **FR-011**: Store-connected logic MUST live in feature/organism components or headless hooks:
  - Feature components may subscribe to stores and call store actions
  - Molecules should remain props-first by default
- **FR-012**: Remove `window.alert()` from user flows; use toasts (Spanish-first).
- **FR-013**: Toast infrastructure MUST be mounted once at the app root (single `Toaster`).

### Non-Functional Requirements (Constitution gates)

- **NFR-001**: No auth libraries in MVP (`@supabase/auth-helpers-*`, `@supabase/auth-ui-*`) (Article IX).
- **NFR-002**: No payment SDKs in MVP (`stripe*`, `@stripe/*`) (Article V).
- **NFR-003**: Mobile-first performance: avoid heavy dependencies unless justified (Article IV).
- **NFR-004**: Spanish-first UX copy for user-facing text (Article X).
- **NFR-005**: TypeScript-first; no `any` introduced (Article VI).

## Success Criteria *(mandatory)*

- **SC-001**: `clsx` used for conditional class composition in newly-refactored UI components.
- **SC-002**: User-visible errors/blocks use `sonner` toasts (Spanish) instead of `alert()`.
- **SC-003**: At least these pages become thin wrappers that render feature components:
  - `src/pages/Cart.tsx`
  - `src/pages/PublicCart.tsx`
  - `src/pages/ProductDetail.tsx`
  - `src/pages/BundleDetail.tsx`
- **SC-004**: No disallowed MVP libraries are added.
- **SC-005**: Grep check: no remaining `alert(` usage in `src/`.
- **SC-006**: Grep check: no `supabase.` usage in `src/pages/*`.
- **SC-007**: Grep check: no `use*Store.getState()` usage inside `src/pages/*`.
- **SC-008**: Presentation refactor readiness:
  - Token source of truth exists (CSS variables)
  - Pages/features can move from inline styles → classnames without touching stores/services/models


