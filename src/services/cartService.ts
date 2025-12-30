import { supabase } from "@/lib/supabase";
import type { Database } from "@/types/database";

type CartRPCResult = Database["public"]["Functions"]["create_cart"]["Returns"][0];

/**
 * Cart service for cart operations via Supabase RPC.
 * All operations are public (no auth required) and RLS enforces access control.
 */
export const cartService = {
  /**
   * Create a new anonymous cart via RPC.
   * Returns cart_id and short_id.
   * 
   * @param expiresInHours - Cart expiration time in hours (default: 72)
   */
  async createCart(expiresInHours: number = 72): Promise<CartRPCResult> {
    const { data, error } = await supabase.rpc("create_cart", {
      p_expires_in_hours: expiresInHours,
    });

    if (error) {
      throw new Error(`Failed to create cart: ${error.message}`);
    }

    if (!data || data.length === 0) {
      throw new Error("No data received from create_cart RPC");
    }

    return data[0];
  },
};

