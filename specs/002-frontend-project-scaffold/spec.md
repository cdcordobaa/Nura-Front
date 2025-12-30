# Feature Specification: Frontend Project Scaffold

**Feature Branch**: `002-frontend-project-scaffold`  
**Created**: 2025-12-30  
**Status**: Draft  
**Input**: User description: "Phase 0/1 scaffolding from MVP plan, spliced to match constitution."

## Splice Notes (Plan ↔ Constitution)

- The original plan includes authentication helpers; **MVP MUST NOT include authentication** (Constitution Article IX).
- Environment variables can include placeholders for “future” payments, but **must not be used** in MVP (Constitution Article V).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Proyecto corre localmente y respeta estándares (Priority: P1)

Como desarrollador, quiero poder correr el frontend localmente con tipado estático, linting, rutas base y conexión a Supabase (sin autenticación).

**Why this priority**: Desbloquea todo el trabajo posterior sin violar no-auth / WhatsApp-only.

**Independent Test**: El servidor de desarrollo arranca; se puede navegar a rutas base; se puede ejecutar una operación pública en Supabase sin autenticación (ej. crear carrito vía RPC).

**Acceptance Scenarios**:

1. **Given** el repo limpio, **When** instalo deps y arranco dev server, **Then** la app inicia sin errores.
2. **Given** variables de entorno configuradas, **When** inicializo Supabase client, **Then** puedo hacer una llamada pública (sin auth).

---

### Edge Cases

- Variables faltantes: UX de error clara para dev (no runtime crash en producción sin guardas).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: El proyecto MUST ser type-safe (sin `any` en boundaries) y usar código tipado por defecto (Constitution Article VI).
- **FR-002**: El proyecto MUST configurar un cliente Supabase para operaciones públicas **sin autenticación** (Constitution Article IX).
- **FR-003**: El proyecto SHOULD configurar un sistema de rutas mínimas (sin implementar páginas finales aún).
- **FR-004**: El proyecto SHOULD incorporar una base de testing recomendada por el repo (ver `docs/standards/testing-strategy.md`).
- **FR-005**: Todas las strings de UX (si se agregan) MUST ser en español (Colombia) (Article X).

### Key Entities *(include if feature involves data)*

- **Configuración de entorno**: variables necesarias para conectar a Supabase y habilitar el entorno de desarrollo.
- **Rutas base**: mapa mínimo de rutas para navegar la app durante desarrollo.
- **Cliente de datos (Supabase)**: capa de acceso para llamadas públicas (ej. RPC) sin autenticación.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: El entorno local corre y permite navegar las rutas base sin errores.
- **SC-002**: La app puede ejecutar al menos una operación pública en Supabase sin autenticación (ej. RPC de carrito).

## Validation Gates Checklist (Constitution-tied)

- [ ] **Article VI**: No `any`, TS en boundaries.
- [ ] **Article IX**: No auth helpers / no login UI.
- [ ] **Article X**: Spanish-first (si hay strings).


