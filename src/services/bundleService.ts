import { supabase } from "@/lib/supabase";
import type { Database } from "@/types/database";

type BundleRow = Database["public"]["Tables"]["bundles"]["Row"];
type BundleProductRow = Database["public"]["Tables"]["bundle_products"]["Row"];

/**
 * Bundle service for fetching bundles from Supabase.
 * All queries are public (no auth required) and RLS enforces active-only visibility.
 */
export const bundleService = {
  /**
   * Fetch all active bundles.
   * RLS ensures only active bundles are returned.
   */
  async getAll(): Promise<BundleRow[]> {
    const { data, error } = await supabase
      .from("bundles")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      throw new Error(`Failed to fetch bundles: ${error.message}`);
    }

    return data ?? [];
  },

  /**
   * Fetch a single bundle by ID.
   * Returns null if bundle not found or inactive (RLS filtered).
   */
  async getById(id: string): Promise<BundleRow | null> {
    const { data, error } = await supabase
      .from("bundles")
      .select("*")
      .eq("id", id)
      .single();

    if (error) {
      if (error.code === "PGRST116") {
        // No rows returned
        return null;
      }
      throw new Error(`Failed to fetch bundle: ${error.message}`);
    }

    return data;
  },

  /**
   * Fetch bundle composition (products included in bundle).
   * Returns products with quantities from bundle_products table.
   */
  async getComposition(bundleId: string): Promise<Array<{
    product: Database["public"]["Tables"]["products"]["Row"];
    quantity: number;
    sortOrder: number;
  }>> {
    // First get bundle_products rows
    const { data: bundleProducts, error: bpError } = await supabase
      .from("bundle_products")
      .select("product_id, quantity, sort_order")
      .eq("bundle_id", bundleId)
      .order("sort_order", { ascending: true });

    if (bpError) {
      throw new Error(`Failed to fetch bundle composition: ${bpError.message}`);
    }

    if (!bundleProducts || bundleProducts.length === 0) {
      return [];
    }

    // Then fetch products for those IDs
    const productIds = bundleProducts.map((bp) => bp.product_id);
    const { data: products, error: productsError } = await supabase
      .from("products")
      .select("*")
      .in("id", productIds);

    if (productsError) {
      throw new Error(`Failed to fetch bundle products: ${productsError.message}`);
    }

    // Map products to bundle_products with quantities
    const productMap = new Map(
      (products ?? []).map((p) => [p.id, p])
    );

    return bundleProducts
      .map((bp) => {
        const product = productMap.get(bp.product_id);
        if (!product) return null;
        return {
          product,
          quantity: bp.quantity,
          sortOrder: bp.sort_order,
        };
      })
      .filter((item): item is { product: Database["public"]["Tables"]["products"]["Row"]; quantity: number; sortOrder: number } => 
        item !== null
      );
  },
};

