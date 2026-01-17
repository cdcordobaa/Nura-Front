import { useQuery } from "@tanstack/react-query";
import { bundleService } from "@/services/bundleService";
import { mapBundleToDetail } from "@/models/bundle";
import type { BundleDetail } from "@/models/bundle";
import type { Database } from "@/types/database";

type ProductRow = Database["public"]["Tables"]["products"]["Row"];

interface BundleCompositionItem {
  product: ProductRow;
  quantity: number;
  sortOrder: number;
}

/**
 * React Query hook for fetching a single bundle by ID (server-state caching).
 * 
 * Layer: Data (React Query wraps service)
 * 
 * This hook handles:
 * - Server-state caching per bundle ID
 * - Automatic refetching
 * - Loading/error states
 */
export function useBundle(id: string | undefined) {
  return useQuery<{
    bundle: BundleDetail | null;
    composition: BundleCompositionItem[];
  }>({
    queryKey: ["bundle", id],
    queryFn: async () => {
      if (!id) {
        return {
          bundle: null,
          composition: [],
        };
      }

      const [bundleData, compositionData] = await Promise.all([
        bundleService.getById(id),
        bundleService.getComposition(id),
      ]);

      return {
        bundle: bundleData ? mapBundleToDetail(bundleData) : null,
        composition: compositionData,
      };
    },
    enabled: !!id,
  });
}



