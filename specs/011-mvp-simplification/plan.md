# Plan: MVP Simplification (Feature 011)

**Goal**: Streamline Nura-Front for a lean MVP by removing search functionality and related products, while maintaining a premium "Natural Wellness" design.

## User Review Required
> [!IMPORTANT]
> This plan removes the Sidebar from the Products page in favor of a horizontal category filter. This improves the mobile-first experience for small catalogs (<20 items).

## Proposed Changes

### 1. State Management (`src/stores/`)
#### [MODIFY] `useProductStore.ts`
- Remove `searchQuery` state.
- Remove `setSearchQuery` action.

### 2. Components (`src/components/`)
#### [MODIFY] `ProductDetailFeature.tsx` (or page wrapper)
- Remove "Related Products" section.

### 3. Pages (`src/pages/`)
#### [MODIFY] `Home.tsx`
- Remove search input from Hero section.
- Add primary CTA button "Ver Catálogo" pointing to `/products`.

#### [MODIFY] `Products.tsx`
- Remove `useDebounce` hook usage.
- Remove search input field.
- Remove Sidebar column.
- Implement sticky horizontal category pills at top.
- Remove local filtering logic for name/search.
- Keep category filtering.

## Verification Plan

### Automated Tests
- `npm run test`: Verify no regressions in existing stores (might need to update tests if they rely on `searchQuery`).

### Manual Verification
1. **Home**: Verify Hero looks good without search bar.
2. **Catalog**: Verify products list shows all items. Verify category pills work.
3. **Detail**: Verify no "Related Products" section at bottom.
4. **Mobile**: Check horizontal category scroll on 375px viewport.
