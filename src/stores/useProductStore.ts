import { create } from 'zustand';

/**
 * Product Store
 * 
 * Manages client-side product catalog state: search query, filters, selected product.
 * 
 * Domain: Product catalog (client state)
 * Layer: State (Zustand store)
 * 
 * Note: Server-state (product data) is managed by React Query hooks (useProducts, useProduct).
 * This store manages UI/client state like search filters and selected product.
 */
interface ProductStoreState {
  // Client state: search query
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  
  // Client state: selected product ID (for navigation/modal state)
  selectedProductId: string | null;
  setSelectedProductId: (id: string | null) => void;
}

export const useProductStore = create<ProductStoreState>((set) => ({
  searchQuery: '',
  setSearchQuery: (query: string) => set({ searchQuery: query }),
  
  selectedProductId: null,
  setSelectedProductId: (id: string | null) => set({ selectedProductId: id }),
}));

