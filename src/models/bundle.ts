import type { Database } from "@/types/database";
import { formatCOPPrice } from "./product";

type BundleRow = Database["public"]["Tables"]["bundles"]["Row"];

export interface BundleListItem {
  id: string;
  name: string;
  primaryImageUrl: string | null;
  priceDisplay: string;
  priceCents: number;
  currency: string;
}

export interface BundleDetail extends BundleListItem {
  description: string | null;
  images: string[];
  tags: string[];
  slug: string | null;
}

export interface BundleCompositionItem {
  productId: string;
  productName: string;
  quantity: number;
  priceDisplay: string;
  priceCents: number;
}

/**
 * Map database bundle row to UI list item.
 */
export function mapBundleToListItem(bundle: BundleRow): BundleListItem {
  return {
    id: bundle.id,
    name: bundle.name,
    primaryImageUrl: bundle.images && bundle.images.length > 0 ? bundle.images[0] ?? null : null,
    priceDisplay: formatCOPPrice(bundle.price_cents),
    priceCents: bundle.price_cents,
    currency: bundle.currency,
  };
}

/**
 * Map database bundle row to UI detail view.
 */
export function mapBundleToDetail(bundle: BundleRow): BundleDetail {
  return {
    id: bundle.id,
    name: bundle.name,
    primaryImageUrl: bundle.images && bundle.images.length > 0 ? bundle.images[0] ?? null : null,
    priceDisplay: formatCOPPrice(bundle.price_cents),
    priceCents: bundle.price_cents,
    currency: bundle.currency,
    description: bundle.description,
    images: bundle.images ?? [],
    tags: bundle.tags ?? [],
    slug: bundle.slug,
  };
}



