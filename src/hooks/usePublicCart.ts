import { useQuery } from "@tanstack/react-query";
import { cartService } from "@/services/cartService";
import { mapCartPublicToLine, extractCartMetadata, calculateCartTotal } from "@/models/cart";
import type { CartLine, CartMetadata } from "@/models/cart";
import { formatCOP } from "@/utils/money";

/**
 * React Query hook for fetching public cart by shortId (server-state caching).
 * 
 * Layer: Data (React Query wraps service)
 * 
 * This hook:
 * - Fetches cart from Supabase with live pricing via get_cart_public
 * - Returns cart lines with current prices
 * - Handles not found (empty result) as null metadata
 */
export function usePublicCart(shortId: string | undefined) {
  return useQuery<{
    metadata: CartMetadata | null;
    lines: CartLine[];
    totalCents: number;
    totalDisplay: string;
    hasUnavailableItems: boolean;
  }>({
    queryKey: ["publicCart", shortId],
    queryFn: async () => {
      if (!shortId) {
        return {
          metadata: null,
          lines: [],
          totalCents: 0,
          totalDisplay: formatCOP(0),
          hasUnavailableItems: false,
        };
      }

      const rows = await cartService.getCartPublic(shortId);
      
      // Empty result means cart not found or expired
      if (rows.length === 0) {
        return {
          metadata: null,
          lines: [],
          totalCents: 0,
          totalDisplay: formatCOP(0),
          hasUnavailableItems: false,
        };
      }

      const metadata = extractCartMetadata(rows);
      const lines = rows.map(mapCartPublicToLine);
      const totalCents = calculateCartTotal(lines);
      const hasUnavailableItems = lines.some(line => !line.isAvailable);
      const totalDisplay = formatCOP(totalCents);

      return {
        metadata,
        lines,
        totalCents,
        totalDisplay,
        hasUnavailableItems,
      };
    },
    enabled: !!shortId,
    staleTime: 30 * 1000, // 30 seconds (prices can change)
  });
}

