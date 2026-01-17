import { useQuery } from "@tanstack/react-query";
import { bundleService } from "@/services/bundleService";
import { mapBundleToListItem } from "@/models/bundle";

/**
 * React Query hook for fetching all bundles (server-state caching).
 * 
 * Layer: Data (React Query wraps service)
 * 
 * This hook handles:
 * - Server-state caching
 * - Automatic refetching
 * - Loading/error states
 */
export function useBundles() {
  return useQuery({
    queryKey: ["bundles"],
    queryFn: async () => {
      const data = await bundleService.getAll();
      return data.map(mapBundleToListItem);
    },
  });
}



