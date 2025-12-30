import { useQuery } from "@tanstack/react-query";
import { productService } from "@/services/productService";
import { mapProductToListItem } from "@/models/product";
import type { ProductListItem } from "@/models/product";

/**
 * React Query hook for fetching all products (server-state caching).
 * 
 * Layer: Data (React Query wraps service)
 * 
 * This hook handles:
 * - Server-state caching
 * - Automatic refetching
 * - Loading/error states
 */
export function useProducts() {
  return useQuery({
    queryKey: ["products"],
    queryFn: async () => {
      const data = await productService.getAll();
      return data.map(mapProductToListItem);
    },
  });
}

