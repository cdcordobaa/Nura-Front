# Feature Specification: Public Cart Page + WhatsApp Checkout (MVP)

**Feature Branch**: `006-public-cart-whatsapp-checkout`  
**Created**: 2025-12-30  
**Status**: Draft  
**Input**: User description: "Cart MVP + WhatsApp checkout + public cart page (spliced to constitution)."

## Splice Notes (Plan ↔ Constitution)

The provided plan’s Phase 6 proposes an in-app checkout form collecting delivery details. **MVP MUST NOT include in-app checkout forms** (Article V).

In MVP:
- Checkout = **generate `wa.me` link + Spanish message**.
- Any delivery/payment details are collected by the business via WhatsApp chat.

## Prerequisites

- DB schema + RPC from `specs/001-supabase-core-schema/`
- Cart store + sync from `specs/005-cart-mvp-sync/`

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Ver carrito público por `short_id` (Priority: P1)

Como usuario, quiero abrir `/cart/{short_id}` y ver el carrito desde Supabase con precios actuales.

**Independent Test**: pegar la URL en incógnito y renderiza el carrito.

**Acceptance Scenarios**:

1. **Given** un `short_id` válido, **When** abro `/cart/{short_id}`, **Then** veo ítems, cantidades, precios actuales y total COP.
2. **Given** un `short_id` inválido, **When** abro `/cart/{short_id}`, **Then** veo mensaje “Carrito no encontrado”.

---

### User Story 2 - Finalizar por WhatsApp (Priority: P1)

Como usuario, quiero presionar “Finalizar por WhatsApp” para abrir un chat con mensaje prellenado e incluir el link del carrito.

**Independent Test**: el botón genera `https://wa.me/{number}?text=...` con encoding correcto.

**Acceptance Scenarios**:

1. **Given** carrito con ítems disponibles, **When** presiono el botón, **Then** abre WhatsApp con el mensaje en español y el link.
2. **Given** hay ítems no disponibles, **When** intento finalizar, **Then** se bloquea y se muestra “Hay productos no disponibles”.

---

### Edge Cases

- Cambios de precio: siempre se reflejan; mostrar aviso si cambia.
- Offline: la página pública debe mostrar error de red y retry.

## Requirements *(mandatory)*

- **FR-001**: Ruta pública MUST ser `/cart/{short_id}`.
- **FR-002**: Datos MUST venir de `get_cart_public(short_id)` (live pricing).
- **FR-003**: Checkout MUST ser solo `wa.me` (sin forms) (Article V).
- **FR-004**: Mensaje MUST estar en español (Colombia) e incluir link al carrito (Article X).
- **FR-005**: Implementation MUST follow repo standards:
  - Layered architecture: `docs/standards/front-architecture.md`
  - Separation of concerns: `docs/standards/separation-of-concerns.md`

## WhatsApp Message Format (Colombian Spanish)

**Template (con saltos de línea `\n`):**

- `Hola Nura, quiero hacer un pedido.\n\n`
- `Link del carrito: {APP_ORIGIN}/cart/{short_id}\n\n`
- `¿Me confirmas disponibilidad y el total final?\n`


