import { supabase } from "@/lib/supabase";
import type { Database } from "@/types/database";

type CartRPCResult = Database["public"]["Functions"]["create_cart"]["Returns"][0];
type CartPublicRow = Database["public"]["Functions"]["get_cart_public"]["Returns"][0];
type CartItemType = Database["public"]["Enums"]["cart_item_type"];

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

    const result = data[0];
    if (!result) {
      throw new Error("Invalid response from create_cart RPC");
    }

    return result;
  },

  /**
   * Set cart item quantity via RPC.
   * 
   * @param shortId - Cart short_id
   * @param itemType - 'product' or 'bundle'
   * @param itemId - Product or bundle UUID
   * @param quantity - Quantity (0 or negative removes item)
   */
  async setCartItemQuantity(
    shortId: string,
    itemType: CartItemType,
    itemId: string,
    quantity: number
  ): Promise<void> {
    const { error } = await supabase.rpc("set_cart_item_quantity", {
      p_short_id: shortId,
      p_item_type: itemType,
      p_item_id: itemId,
      p_quantity: quantity,
    });

    if (error) {
      throw new Error(`Failed to set cart item quantity: ${error.message}`);
    }
  },

  /**
   * Get cart with live pricing via RPC.
   * Returns cart lines with current prices from database.
   * 
   * @param shortId - Cart short_id
   */
  async getCartPublic(shortId: string): Promise<CartPublicRow[]> {
    const { data, error } = await supabase.rpc("get_cart_public", {
      p_short_id: shortId,
    });

    if (error) {
      throw new Error(`Failed to get cart: ${error.message}`);
    }

    return data ?? [];
  },
};

