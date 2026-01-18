# Feature Specification: MVP Simplification (Lean Wellness)

**Feature Branch**: `011-mvp-simplification`
**Created**: 2026-01-17
**Status**: Draft
**Input**: User request for simplified MVP (max 20 products, no search, no related items).

## Prerequisites

- **Constitutional Compliance**: Must adhere to all 10 articles (specifically IV Mobile First and VIII Design System).
- **Previous Specs**: Builds upon `010-visual-refresh` but reduces scope.
- **Visual Reference**: See `ux-design.md` for high-fidelity mockups of the simplified pages.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Simplified Browsing (Priority: P1)
Como usuario, quiero ver todos los productos disponibles en una sola vista simple, porque son pocos y no necesito buscar.

**Acceptance Scenarios**:
1. **Given** la página de productos, **Then** NO veo barra de búsqueda.
2. **Given** la página de productos, **Then** veo un scroll simple con todos los items.
3. **Given** el home, **Then** NO veo barra de búsqueda en el hero.

### User Story 2 - Clean Detail View (Priority: P1)
Como usuario, quiero ver el detalle del producto sin distracciones.

**Acceptance Scenarios**:
1. **Given** la página de detalle de producto, **Then** NO veo la sección "Productos Relacionados" o "Te podría interesar".
2. **Then** el foco está 100% en el botón de compra y los beneficios.

## Requirements *(mandatory)*

- **FR-001**: **Remove Search Functionality**
    - Remove search bar from Header (Desktop & Mobile).
    - Remove search bar from Hero section in Home.
    - Remove search bar from Products listing page.
    - Remove `searchQuery` state from `useProductStore`.

- **FR-002**: **Remove Related Products**
    - Remove "Te podría interesar" / Related Products slider from `ProductDetail.tsx`.
    - Remove logic fetching related items.

- **FR-003**: **Streamline Navigation**
    - Keep "Productos" and "Bundles" top links.
    - Ensure sidebar filters (if any) are minimal or removed if product count is <20 (User suggestion: "max 20 products... make it very simple"). *Decision: Keep basic category pills filters for quick jumping, but remove complex sidebar.*

- **FR-004**: **Maintain Top-Notch Design**
    - The removal of elements must NOT degrade the UI.
    - White space should be used elegantly to replace removed dense elements.
    - Hero section should remain impactful without the search input (e.g., larger CTA button "Ver Catálogo").

## Scope of Changes

### 1. Home Page
- **Delete**: Search input in Hero.
- **Add**: Prominent "Ver Todos los Productos" button in Hero.

### 2. Products Page (`/products`)
- **Delete**: Search bar in header.
- **Simplify**: Sidebar. If <20 products, sidebar might be overkill.
    - *Proposed*: Replace Sidebar with horizontal category pills (Sticky) at top of list. This aligns better with "Mobile First" and "Simple".

### 3. Product Detail Page
- **Delete**: Related products carousel.
- **Adjust**: Layout to be centered or better focused now that bottom clutter is gone.

### 4. Store (State)
- **Delete**: Search logic from `useProductStore`.
- **Refactor**: Remove `searchQuery` filtering from hooks.

## Visual Design Update (Natural Wellness)
- **Hero**: Center the value proposition.
- **Listings**: Clean grid, focus on high-quality images.

## Constitutional Check
- **Article I (DB)**: No schema changes.
- **Article IV (Mobile)**: Removing search/sidebar improves mobile UX (less clutter).
- **Article IX (No Auth)**: Maintained.
- **Article X (Spanish)**: Maintained.
