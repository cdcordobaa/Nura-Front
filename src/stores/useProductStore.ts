import { create } from 'zustand';

/**
 * Product Store
 * 
 * Manages client-side product catalog state: selected product.
 * 
 * Domain: Product catalog (client state)
 * Layer: State (Zustand store)
 * 
 * Note: Server-state (product data) is managed by React Query hooks (useProducts, useProduct).
 * This store manages UI/client state like selected product.
 */
interface ProductStoreState {
  // Client state: selected product ID (for navigation/modal state)
  selectedProductId: string | null;
  setSelectedProductId: (id: string | null) => void;
}

export const useProductStore = create<ProductStoreState>((set) => ({
  selectedProductId: null,
  setSelectedProductId: (id: string | null) => set({ selectedProductId: id }),
}));

