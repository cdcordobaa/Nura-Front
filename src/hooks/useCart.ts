import { useQuery } from "@tanstack/react-query";
import { cartService } from "@/services/cartService";
import { mapCartPublicToLine, extractCartMetadata, calculateCartTotal } from "@/models/cart";
import type { CartLine, CartMetadata } from "@/models/cart";
import { useCartStore } from "@/stores/useCartStore";

/**
 * React Query hook for fetching cart with live pricing.
 * 
 * Layer: Data (React Query wraps service)
 * 
 * This hook:
 * - Fetches cart from Supabase with live pricing via get_cart_public
 * - Returns cart lines with current prices
 * - Automatically refetches when shortId changes
 */
export function useCart() {
  const shortId = useCartStore((state) => state.shortId);

  return useQuery<{
    metadata: CartMetadata | null;
    lines: CartLine[];
    totalCents: number;
    totalDisplay: string;
    hasUnavailableItems: boolean;
  }>({
    queryKey: ["cart", shortId],
    queryFn: async () => {
      if (!shortId) {
        return {
          metadata: null,
          lines: [],
          totalCents: 0,
          totalDisplay: "COP $0",
          hasUnavailableItems: false,
        };
      }

      const rows = await cartService.getCartPublic(shortId);
      const metadata = extractCartMetadata(rows);
      const lines = rows.map(mapCartPublicToLine);
      const totalCents = calculateCartTotal(lines);
      const hasUnavailableItems = lines.some(line => !line.isAvailable);
      
      // Format total
      const totalDisplay = new Intl.NumberFormat("es-CO", {
        style: "currency",
        currency: "COP",
        maximumFractionDigits: 0,
      }).format(totalCents);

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

