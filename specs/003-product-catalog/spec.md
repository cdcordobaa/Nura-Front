# Feature Specification: Product Catalog (Browse, Search, Detail)

**Feature Branch**: `003-product-catalog`  
**Created**: 2025-12-30  
**Status**: Draft  
**Input**: User description: "Phase 3 product catalog feature (spliced)."

## Dependencies / Prerequisites

- Requires schema from `specs/001-supabase-core-schema/` applied (products readable publicly).
- Requires frontend scaffold from `specs/002-frontend-project-scaffold/`.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Ver catálogo de productos (Priority: P1)

Como usuario, quiero ver un listado de productos con precio y disponibilidad para decidir qué comprar.

**Independent Test**: Con 3 productos activos, `/productos` lista items con precio en COP.

**Acceptance Scenarios**:

1. **Given** productos activos, **When** abro `/productos`, **Then** veo cards con nombre, precio COP y estado (disponible / agotado).
2. **Given** un producto inactivo, **When** abro `/productos`, **Then** no aparece.

---

### User Story 2 - Buscar productos (Priority: P2)

Como usuario, quiero buscar por nombre/tags para encontrar rápido un producto.

**Independent Test**: Escribir “melatonina” filtra resultados.

---

### User Story 3 - Ver detalle de producto (Priority: P2)

Como usuario, quiero abrir el detalle del producto para ver descripción e imágenes y agregarlo al carrito.

**Independent Test**: `/producto/:id` muestra información y botón “Agregar al carrito”.

---

### Edge Cases

- Sin resultados: estado vacío en español.
- Error de red: estado de error con retry.

## Requirements *(mandatory)*

- **FR-001**: Catálogo MUST leer productos desde Supabase con type safety.
- **FR-002**: Todas las strings visibles MUST ser español (Colombia).
- **FR-003**: Precios MUST mostrarse en COP sin decimales (es-CO).

## Success Criteria *(mandatory)*

- **SC-001**: Un usuario puede encontrar un producto y navegar al detalle desde móvil.


