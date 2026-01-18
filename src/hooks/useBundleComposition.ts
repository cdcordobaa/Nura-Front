import { useQuery } from "@tanstack/react-query";
import { bundleService } from "@/services/bundleService";
import type { Database } from "@/types/database";

export type BundleCompositionItem = {
    product: Database["public"]["Tables"]["products"]["Row"];
    quantity: number;
    sortOrder: number;
};

export function useBundleComposition(bundleId: string | undefined) {
    return useQuery({
        queryKey: ["bundle-composition", bundleId],
        queryFn: async () => {
            if (!bundleId) throw new Error("Bundle ID is required");
            return bundleService.getComposition(bundleId);
        },
        enabled: !!bundleId,
    });
}
