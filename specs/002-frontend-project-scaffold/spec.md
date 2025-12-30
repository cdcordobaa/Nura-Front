# Feature Specification: Frontend Project Scaffold (Vite + React + TypeScript)

**Feature Branch**: `002-frontend-project-scaffold`  
**Created**: 2025-12-30  
**Status**: Draft  
**Input**: User description: "Phase 0/1 scaffolding from MVP plan, spliced to match constitution."

## Splice Notes (Plan ↔ Constitution)

- The plan lists `@supabase/auth-helpers-react`; **this is NOT allowed in MVP** (Article IX + `docs/standards/tech-stack.md`).
- Environment variables can include placeholders for “future” Stripe, but **must not be used** in MVP.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Proyecto corre localmente y respeta estándares (Priority: P1)

Como desarrollador, quiero poder correr el frontend localmente con TypeScript, linting, rutas base y cliente Supabase configurado (sin auth).

**Why this priority**: Desbloquea todo el trabajo posterior sin violar no-auth / WhatsApp-only.

**Independent Test**: `npm run dev` arranca; navegar a rutas base; Supabase client puede llamar RPC pública (ej. `create_cart`).

**Acceptance Scenarios**:

1. **Given** el repo limpio, **When** instalo deps y arranco dev server, **Then** la app inicia sin errores.
2. **Given** variables de entorno configuradas, **When** inicializo Supabase client, **Then** puedo hacer una llamada pública (sin auth).

---

### Edge Cases

- Variables faltantes: UX de error clara para dev (no runtime crash en producción sin guardas).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: El proyecto MUST usar TypeScript-first (no JS-only files) (Article VI).
- **FR-002**: El proyecto MUST configurar Supabase client con `@supabase/supabase-js` (sin auth helpers) (Article IX).
- **FR-003**: El proyecto SHOULD configurar React Router con rutas mínimas (sin implementar páginas finales aún).
- **FR-004**: El proyecto SHOULD incorporar base para Vitest (según `docs/standards/testing-strategy.md`).
- **FR-005**: Todas las strings de UX (si se agregan) MUST ser en español (Colombia) (Article X).

## Success Criteria *(mandatory)*

- **SC-001**: Dev server corre y navega rutas base.
- **SC-002**: Supabase client logra ejecutar RPC pública sin auth.

## Validation Gates Checklist (Constitution-tied)

- [ ] **Article VI**: No `any`, TS en boundaries.
- [ ] **Article IX**: No auth helpers / no login UI.
- [ ] **Article X**: Spanish-first (si hay strings).


