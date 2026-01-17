import { useQuery } from "@tanstack/react-query";
import { productService } from "@/services/productService";
import { mapProductToDetail } from "@/models/product";
import type { ProductDetail } from "@/models/product";

/**
 * React Query hook for fetching a single product by ID (server-state caching).
 * 
 * Layer: Data (React Query wraps service)
 * 
 * This hook handles:
 * - Server-state caching per product ID
 * - Automatic refetching
 * - Loading/error states
 */
export function useProduct(id: string | undefined) {
  return useQuery<ProductDetail | null>({
    queryKey: ["product", id],
    queryFn: async () => {
      if (!id) return null;
      const data = await productService.getById(id);
      return data ? mapProductToDetail(data) : null;
    },
    enabled: !!id,
  });
}



