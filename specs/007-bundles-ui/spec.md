# Feature Specification: Bundles UI (List + Detail + Add to Cart)

**Feature Branch**: `007-bundles-ui`  
**Created**: 2025-12-30  
**Status**: Draft  
**Input**: User description: "Phase 5 bundles (spliced; bundles are single priced items)."

## Prerequisites

- Schema `bundles` + `bundle_products` from `specs/001-supabase-core-schema/`
- Cart store from `specs/005-cart-mvp-sync/`

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Ver bundles (Priority: P2)

Como usuario, quiero ver bundles para comprar paquetes con descuento.

**Acceptance Scenarios**:

1. **Given** bundles activos, **When** abro `/paquetes`, **Then** veo lista con precio COP y CTA “Agregar al carrito”.

---

### User Story 2 - Ver detalle de bundle (Priority: P2)

Como usuario, quiero ver qué incluye el bundle (composición) y agregarlo al carrito como un solo ítem.

**Acceptance Scenarios**:

1. **Given** un bundle, **When** abro su detalle, **Then** veo productos incluidos (desde `bundle_products`) pero el precio a cobrar es el `bundles.price_cents`.

## Requirements *(mandatory)*

- **FR-001**: Bundle MUST agregarse al carrito como `item_type='bundle'` (single line item) (Article III).
- **FR-002**: UI strings en español (Colombia) + COP.
- **FR-003**: Implementation MUST follow repo standards:
  - Layered architecture: `docs/standards/front-architecture.md`
  - Separation of concerns: `docs/standards/separation-of-concerns.md`


