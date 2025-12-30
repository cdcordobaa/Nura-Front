import type { Database } from "@/types/database";

type ProductRow = Database["public"]["Tables"]["products"]["Row"];

export interface ProductListItem {
  id: string;
  name: string;
  primaryImageUrl: string | null;
  priceDisplay: string;
  availability: "in_stock" | "out_of_stock";
  stock: number;
}

export interface ProductDetail extends ProductListItem {
  description: string | null;
  images: string[];
  tags: string[];
  priceCents: number;
  currency: string;
}

/**
 * Format COP price from cents to display string.
 * Uses es-CO locale with no decimals.
 */
export function formatCOPPrice(cents: number): string {
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  }).format(cents);
}

/**
 * Map database product row to UI list item.
 */
export function mapProductToListItem(product: ProductRow): ProductListItem {
  return {
    id: product.id,
    name: product.name,
    primaryImageUrl: product.images && product.images.length > 0 ? product.images[0] ?? null : null,
    priceDisplay: formatCOPPrice(product.price_cents),
    availability: product.stock > 0 ? "in_stock" : "out_of_stock",
    stock: product.stock,
  };
}

/**
 * Map database product row to UI detail view.
 */
export function mapProductToDetail(product: ProductRow): ProductDetail {
  return {
    id: product.id,
    name: product.name,
    primaryImageUrl: product.images && product.images.length > 0 ? product.images[0] ?? null : null,
    priceDisplay: formatCOPPrice(product.price_cents),
    availability: product.stock > 0 ? "in_stock" : "out_of_stock",
    stock: product.stock,
    description: product.description,
    images: product.images ?? [],
    tags: product.tags ?? [],
    priceCents: product.price_cents,
    currency: product.currency,
  };
}

