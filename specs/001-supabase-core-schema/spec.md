# Feature Specification: Supabase Core Schema (Products, Bundles, Anonymous Carts)

**Feature Branch**: `001-supabase-core-schema`  
**Created**: 2025-12-30  
**Status**: Draft  
**Input**: User description: "Follow MVP plan, but DB-first and anonymous carts with live pricing + WhatsApp checkout."

## Splice Notes (Plan ↔ Constitution)

This spec intentionally **overrides** parts of the provided MVP plan to comply with `speckit.constitution`:

- **No auth in MVP (Article IX)**: do **not** use `@supabase/auth-helpers-*` in MVP.
- **WhatsApp checkout only (Article V)**: checkout is a `wa.me` link generator only; no in-app checkout forms.
- **Cart live pricing (Article II)**: cart stores **only** IDs + quantities; prices/totals come from current DB prices.
- **Bundles as single priced item (Article III)**: bundles are referenced as a single cart line with fixed `bundles.price_cents`.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Consultar catálogo público (Priority: P1)

Como visitante, quiero consultar productos y bundles activos para poder armar un carrito.

**Why this priority**: Todo el MVP depende de poder leer catálogo (precios actuales).

**Independent Test**: Con datos seed mínimos, una query pública devuelve solo productos/bundles activos.

**Acceptance Scenarios**:

1. **Given** productos activos, **When** hago `select` público, **Then** obtengo solo `is_active=true` y no eliminados.

---

### User Story 2 - Crear carrito anónimo con `short_id` (Priority: P1)

Como visitante, quiero crear un carrito anónimo y recibir un `short_id` compartible de 6 caracteres.

**Why this priority**: Es la clave del acceso público sin auth (RLS por identificador no adivinable).

**Independent Test**: Ejecutar RPC `create_cart()` devuelve `{ cart_id, short_id }` con `short_id` de 6 chars y único.

**Acceptance Scenarios**:

1. **Given** no existe carrito, **When** llamo `create_cart()`, **Then** crea una fila en `carts` con `short_id` único (6 chars).
2. **Given** colisión de `short_id` (simulada), **When** se inserta otro carrito, **Then** el trigger reintenta hasta ser único.

---

### User Story 3 - Mutar carrito por `short_id` (Priority: P1)

Como visitante, quiero agregar/remover/actualizar cantidades de productos y bundles en un carrito usando `short_id`.

**Why this priority**: Habilita el flujo de carrito sin auth.

**Independent Test**: RPC `set_cart_item_quantity(short_id, item_type, item_id, quantity)` crea/actualiza/elimina líneas según cantidad.

**Acceptance Scenarios**:

1. **Given** `quantity > 0`, **When** seteo item, **Then** el ítem existe y queda consolidado (no duplicados).
2. **Given** `quantity <= 0`, **When** seteo item, **Then** la línea se elimina.
3. **Given** el item está inactivo/eliminado, **When** intento agregarlo, **Then** el RPC rechaza con error.

---

### User Story 4 - Leer carrito público con live pricing (Priority: P1)

Como visitante (o alguien con el link), quiero leer el carrito por `short_id` y ver precios actuales y disponibilidad.

**Why this priority**: Cumple “live pricing” y habilita `/cart/{short_id}`.

**Independent Test**: RPC `get_cart_public(short_id)` retorna líneas con `unit_price_cents` actual y `is_available`.

**Acceptance Scenarios**:

1. **Given** un producto cambia de precio, **When** consulto el carrito, **Then** el `unit_price_cents` refleja el valor nuevo.
2. **Given** un producto está inactivo/eliminado, **When** consulto el carrito, **Then** `is_available=false` y no hay `unit_price_cents`.

---

### Edge Cases

- `short_id` brute force: mitigación DB limitada (no list, RLS + RPC); considerar rate limiting fuera de DB.
- Cantidades inválidas: límites y validación (1..99).
- Carts expirados: `expires_at` bloquea lectura/escritura (RPC).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: El sistema MUST definir tablas `products`, `bundles`, `bundle_products` (opcional para composición), `carts`, `cart_items`.
- **FR-002**: `carts.short_id` MUST ser legible, 6 caracteres, único, generado al crear carrito.
- **FR-003**: `cart_items` MUST guardar solo (`item_type`, `product_id`/`bundle_id`, `quantity`), sin precios/totales persistidos (Article II).
- **FR-004**: `bundles.price_cents` MUST ser precio fijo; bundles en carrito son un único item (Article III).
- **FR-005**: RLS MUST estar habilitado en todas las tablas.
- **FR-006**: Catálogo (`products`, `bundles`) MUST ser legible públicamente solo para filas activas.
- **FR-007**: Carts/items MUST NO ser accesibles por `anon` vía acceso directo a tablas; solo via RPC por `short_id`.
- **FR-008**: RPC MUST validar disponibilidad de productos/bundles antes de permitir writes.

### Key Entities *(include if feature involves data)*

- **products**: precio actual (fuente de verdad), stock, imágenes, tags.
- **bundles**: precio fijo (fuente de verdad) + opcional composición (`bundle_products`).
- **carts**: carrito anónimo con `short_id`.
- **cart_items**: líneas del carrito, con (product|bundle) y `quantity`.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: `create_cart()` siempre retorna un `short_id` único de 6 caracteres.
- **SC-002**: `get_cart_public()` siempre refleja precios actuales desde `products`/`bundles` (Article II).
- **SC-003**: Anon NO puede listar ni leer carritos por SQL directo; solo por RPC con `short_id` (least privilege).

---

## Validation Gates Checklist (Constitution-tied)

- [ ] **Article I**: Migración SQL existe y define RLS + policies/privileges.
- [ ] **Article II**: Cart no almacena totales/precios; totals derivan de DB.
- [ ] **Article III**: Bundles son single priced items.
- [ ] **Article IX**: Nada depende de auth.

---

## Migration Location (DB-first deliverable)

- `specs/001-supabase-core-schema/migrations/001_supabase_core_schema.sql`


