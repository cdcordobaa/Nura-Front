# Feature Specification: Cart MVP (Zustand + localStorage + Supabase sync)

**Feature Branch**: `005-cart-mvp-sync`  
**Created**: 2025-12-30  
**Status**: Draft  
**Input**: User description: "Phase 4 cart, spliced to match live pricing + anonymous carts + offline-safe queue."

## Prerequisites

- DB schema + RPC from `specs/001-supabase-core-schema/`
- Frontend scaffold from `specs/002-frontend-project-scaffold/`

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Carrito persistente y sincronizado (Priority: P1)

Como usuario, quiero que mi carrito se mantenga entre sesiones y se sincronice con Supabase (sin auth) para poder compartirlo por `short_id`.

**Independent Test**: Agregar item, refrescar página, el carrito permanece; desconectar internet y ver cola; reconectar y flush.

**Acceptance Scenarios**:

1. **Given** agrego un producto, **When** recargo, **Then** el carrito sigue igual (persistencia local).
2. **Given** estoy offline, **When** cambio cantidades, **Then** veo “Sin conexión” y los cambios quedan en cola.
3. **Given** vuelvo online, **When** la app detecta conexión, **Then** la cola se sincroniza y el carrito converge con Supabase.

---

### User Story 2 - Totales con live pricing (Priority: P1)

Como usuario, quiero ver totales que siempre reflejen precios actuales del backend.

**Independent Test**: Cambiar `products.price_cents` en Supabase y recargar; total cambia.

---

### Edge Cases

- Operaciones duplicadas: cola debe ser idempotente (o consolidarse) para evitar drift.
- Producto desactivado: marcar “No disponible” y bloquear WhatsApp checkout (en spec 005).

## Requirements *(mandatory)*

- **FR-001**: Estado del carrito MUST vivir en Zustand (Article VII).
- **FR-002**: Persistencia MUST usar localStorage (Article VII).
- **FR-003**: Sync MUST usar RPC por `short_id` y ser offline-safe con cola (Article VII).
- **FR-004**: Totales MUST derivarse de `get_cart_public(short_id)` (live pricing, Article II).
- **FR-005**: No `any`; tipos alineados con DB types generados (Article VI).

## Success Criteria *(mandatory)*

- **SC-001**: Carrito no se pierde al recargar.
- **SC-002**: Offline mutations no se pierden; se reintentan y convergen.


