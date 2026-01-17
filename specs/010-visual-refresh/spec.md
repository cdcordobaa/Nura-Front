# Feature Specification: Visual Refresh (Natural Wellness)

**Feature Branch**: `010-visual-refresh`
**Created**: 2026-01-16
**Status**: Draft
**Input**: User provided reference image ("NutriBundles" UI).

## Prerequisites

- **Constitutional Amendment**: Article VIII ("Galactic Mushroom") must be amended to "Natural Wellness" (or similar) to match the new visual direction.
- **Design System Update**: `docs/standards/design-system.md` must be updated with new tokens.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Immersion Visual (Priority: P1)

Como usuario, quiero sentir calma y bienestar al navegar la tienda (Well-being aesthetic).

**Acceptance Scenarios**:
1. **Given** la página de inicio, **When** cargo la app, **Then** veo colores suaves (creams, greens), tipografía legible y bordes redondeados (soft UI) en lugar de "sci-fi dark mode".
2. **Given** un producto, **When** lo veo en lista, **Then** la tarjeta tiene sombras suaves y fondo claro.

---

### User Story 2 - Carrito Sidebar (Priority: P2)

Como usuario, quiero ver mi carrito integrado visualmente con el nuevo diseño.

**Acceptance Scenarios**:
1. **Given** el sidebar del carrito, **When** se abre, **Then** usa el fondo "glassmorphism" o opaco suave definido en el nuevo diseño.

## Requirements *(mandatory)*

- **FR-001**: Implementar nueva paleta de colores ("Natural Wellness"):
    - **Background**: Soft Cream / White (`#FDFCF8` or similar)
    - **Primary**: Deep Green (Vegetal) (`#2F4F4F` or similar matching image)
    - **Secondary/Accent**: Soft Purple (Lavender - e.g. `#Dcd6f7`)
    - **Text**: Dark Grey (not pure black)
- **FR-002**: Actualizar Tipografía:
    - Headers: Serif or Soft Rounded Sans (e.g., `Merriweather` or `Varela Round` / `Quicksand` match).
    - Body: Clean Sans (Inter or similar).
- **FR-003**: Redondear esquinas (Border Radius) substancialmente (12px-24px) para tarjetas y botones.
- **FR-004**: Actualizar `tailwind.config.ts` y variables CSS con nuevos tokens.
- **FR-005**: Seguir reglas constitucionales (Mobile First, Spanish compliance).

## Scope of Visual Changes *(Complete Store)*

The visual refresh MUST be applied to the following core flows to ensure a complete "Natural Wellness" experience:

### 1. Home Page (Landing)
- **Hero Section**: New copy typography, soft background gradient.
- **Featured Categories**: Rounded pills/cards (as seen in sidebar of image).
- **Featured Bundles**: "Mejora tus dias" section with horizontal scroll or grid.

### 2. Product Catalog (`/products` & `/bundles`)
- **Filters/Sidebar**: "Categorías" navigation with rounded active states (Lavender background).
- **Product Cards**: 
    - Soft white background + Shadow
    - Rounded corners
    - "Agregar" button with deep green branding
    - Heart icon for wishlist/favorites (if implemented)
- **Search Bar**: Pill-shaped input field (visible in header).

### 3. Product Detail Page (PDP)
- **Layout**: Clean white/cream background for product details.
- **Images**: Rounded corners on product galleries.
- **Add to Cart**: Prominent green CTA.

### 4. Application Shell & Navigation
- **Header**: Clean, minimal, pill-shaped search.
- **Cart Sidebar/Drawer**:
    - "Tu carrito" header.
    - Product rows with rounded images.
    - Quantity controls (`- 1 +`) with soft borders.
    - "Finalizar Compra" (WhatsApp) button in primary green.

### 5. Mobile Responsiveness
- Ensure all "glass" or sidebar elements work on 375px screens without overcrowding.

## Visual Analysis (Confirmed from Image)
- **Layout**: Sidebar Navigation (left) + Main Content Area + Right Cart Sidebar (overlay).
- **Cards**: Rounded, "Glass" effect or soft white on gradient background.
- **Background**: Soft gradient (Cream/Green/Lavender).
- **Typography**: Headings look like a clean Sans-Serif (possibly `Outfit` or `Plus Jakarta Sans`), Body is Sans.

