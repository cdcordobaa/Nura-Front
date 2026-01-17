import { supabase } from "@/lib/supabase";
import type { Database } from "@/types/database";

type ProductRow = Database["public"]["Tables"]["products"]["Row"];

/**
 * Product service for fetching products from Supabase.
 * All queries are public (no auth required) and RLS enforces active-only visibility.
 */
export const productService = {
  /**
   * Fetch all active products.
   * RLS ensures only active products are returned.
   */
  async getAll(): Promise<ProductRow[]> {
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      throw new Error(`Failed to fetch products: ${error.message}`);
    }

    return data ?? [];
  },

  /**
   * Fetch a single product by ID.
   * Returns null if product not found or inactive (RLS filtered).
   */
  async getById(id: string): Promise<ProductRow | null> {
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .eq("id", id)
      .single();

    if (error) {
      if (error.code === "PGRST116") {
        // No rows returned
        return null;
      }
      throw new Error(`Failed to fetch product: ${error.message}`);
    }

    return data;
  },
};



