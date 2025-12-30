import type { Database } from "@/types/database";
import { formatCOPPrice } from "./product";

type CartPublicRow = Database["public"]["Functions"]["get_cart_public"]["Returns"][0];
type CartItemType = Database["public"]["Enums"]["cart_item_type"];

/**
 * Cart item in local state (before sync with live pricing).
 */
export interface CartItem {
  itemType: CartItemType;
  itemId: string;
  quantity: number;
}

/**
 * Cart line with live pricing from get_cart_public.
 */
export interface CartLine {
  itemType: CartItemType;
  itemId: string;
  name: string;
  quantity: number;
  unitPriceCents: number;
  lineTotalCents: number;
  currency: string;
  isAvailable: boolean;
  priceDisplay: string;
  lineTotalDisplay: string;
}

/**
 * Cart metadata from get_cart_public.
 */
export interface CartMetadata {
  cartId: string;
  shortId: string;
  status: string;
  expiresAt: string;
}

/**
 * Map get_cart_public row to CartLine with formatted prices.
 */
export function mapCartPublicToLine(row: CartPublicRow): CartLine {
  return {
    itemType: row.item_type,
    itemId: row.item_id,
    name: row.name,
    quantity: row.quantity,
    unitPriceCents: row.unit_price_cents ?? 0,
    lineTotalCents: row.line_total_cents ?? 0,
    currency: row.currency,
    isAvailable: row.is_available,
    priceDisplay: formatCOPPrice(row.unit_price_cents ?? 0),
    lineTotalDisplay: formatCOPPrice(row.line_total_cents ?? 0),
  };
}

/**
 * Extract cart metadata from first row (all rows share same cart metadata).
 */
export function extractCartMetadata(rows: CartPublicRow[]): CartMetadata | null {
  if (rows.length === 0) return null;
  
  const first = rows[0];
  if (!first) return null;
  
  return {
    cartId: first.cart_id,
    shortId: first.short_id,
    status: first.status,
    expiresAt: first.expires_at,
  };
}

/**
 * Calculate total from cart lines.
 */
export function calculateCartTotal(lines: CartLine[]): number {
  return lines.reduce((sum, line) => sum + line.lineTotalCents, 0);
}

