# Feature Specification: Product Catalog

**Feature Branch**: `003-product-catalog`  
**Created**: 2025-12-30  
**Status**: Draft  
**Input**: User description: "Product catalog: browse + search + product detail."

## Dependencies / Prerequisites

- Supabase schema from `specs/001-supabase-core-schema/` is applied (public reads for active products).
- Frontend scaffold from `specs/002-frontend-project-scaffold/` exists (routing + Supabase client + i18n).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Browse product catalog (Priority: P1)

As a shopper, I want to browse a list of active products with current pricing and availability so I can decide what to buy.

**Why this priority**: This is the main entry point of the store and unlocks cart adoption.

**Independent Test**: With 3 seeded active products, visiting `/products` shows a list with COP pricing and stock status.

**Acceptance Scenarios**:

1. **Given** active products exist, **When** I open `/products`, **Then** I see product cards with name, COP price, and availability status.
2. **Given** a product is inactive, **When** I open `/products`, **Then** it does not appear.

---

### User Story 2 - Search products (Priority: P2)

As a shopper, I want to search products by name/tags to find items quickly.

**Why this priority**: Search reduces friction and improves product discovery on mobile.

**Independent Test**: Typing `melatonina` filters results to matching products.

**Acceptance Scenarios**:

1. **Given** products exist, **When** I search by a query, **Then** only matching products are shown.
2. **Given** no products match, **When** I search, **Then** I see an empty state message in Colombian Spanish (via i18n).

---

### User Story 3 - View product detail (Priority: P2)

As a shopper, I want to open a product detail page to see description and images before adding it to cart.

**Why this priority**: Detail pages increase trust and conversion.

**Independent Test**: Opening `/products/:id` renders a product detail view and a clear “Agregar al carrito” CTA (Spanish-first).

**Acceptance Scenarios**:

1. **Given** a valid product id, **When** I open `/products/:id`, **Then** I see product name, description, images, price, and CTA.
2. **Given** an invalid id, **When** I open `/products/:id`, **Then** I see a not-found state in Spanish.

---

### Edge Cases

- Network error: show an error state with retry (Spanish-first).
- Empty results: show a clear empty state (Spanish-first).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The catalog MUST query products from Supabase with full type safety (Constitution Article VI).
- **FR-002**: All user-facing UX strings MUST be Colombian Spanish and must be sourced from the i18n dictionary (Constitution Article X).
- **FR-003**: Prices MUST be displayed in COP using `es-CO` formatting (see `docs/standards/i18n-currency.md`).
- **FR-004**: Only active products MUST be shown (DB enforces this via RLS; UI must not rely on hidden filtering alone).
- **FR-005**: Implementation MUST follow the repo’s architecture and separation-of-concerns standards:
  - Layered architecture (Presentation → State → Service → Model → Utility) per `docs/standards/front-architecture.md`
  - No “god components”: UI must not perform direct data fetching or business rules per `docs/standards/separation-of-concerns.md`

### Key Entities *(include if feature involves data)*

- **Product**: Product from Supabase catalog with current `price_cents`, `stock`, and `is_active`.
- **Search query**: User-entered string to filter products.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A mobile user can browse products and open a product detail page successfully.


