# Feature Specification: i18n Strings (Spanish-first)

**Feature Branch**: `008-i18n-strings`  
**Created**: 2025-12-30  
**Status**: Draft  
**Input**: User description: "Implement i18n for strings so text management is easier."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Usar strings centralizadas en español (Priority: P1)

Como desarrollador, quiero definir y reutilizar todas las strings de UX desde un solo lugar para evitar strings sueltas y facilitar cambios de copy.

**Why this priority**: Reduce errores (strings en inglés, inconsistencias) y hace más simple mantener el copy en español (Constitution Article X).

**Independent Test**: Cambiar un texto en el diccionario central y ver el cambio reflejado en cualquier componente que lo use.

**Acceptance Scenarios**:

1. **Given** una pantalla usa `t("common.loading")`, **When** cambio `common.loading` en el diccionario, **Then** el texto renderizado cambia sin modificar el componente.
2. **Given** un texto requiere variables (ej. cantidad), **When** uso interpolación, **Then** el texto final se renderiza correctamente.

---

### Edge Cases

- Key inexistente: debe fallar de forma visible en desarrollo (type-safe) y no introducir `any`.
- Interpolación incompleta: no debe crashear; debe dejar placeholders claramente visibles en dev.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: El proyecto MUST centralizar strings de UX en un diccionario por locale (inicialmente `es-CO`).
- **FR-002**: El sistema MUST ser type-safe: las keys válidas se derivan del diccionario (sin `any`) (Article VI).
- **FR-003**: Todas las strings MUST ser Colombian Spanish (Article X).
- **FR-004**: El sistema SHOULD soportar interpolación simple de variables (ej. `{cantidad}`).
- **FR-005**: Implementation MUST follow separation-of-concerns: i18n belongs to Utility/Data layers and must not introduce business logic into UI components (see `docs/standards/separation-of-concerns.md`).

### Key Entities *(include if feature involves data)*

- **Diccionario de traducciones**: objeto fuente de verdad para textos.
- **Función `t()`**: traduce una key a string (con parámetros opcionales).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: No se agregan nuevas strings “hardcodeadas” en UI; se referencian desde `t()`.
- **SC-002**: Keys inválidas fallan en compile-time (TypeScript).


