import { Link } from "react-router-dom";
import type { ProductListItem } from "@/models/product";
import { t } from "@/i18n";
import { cn } from "@/lib/utils";

interface ProductCardProps {
  product: ProductListItem;
}

export function ProductCard({ product }: ProductCardProps) {
  return (
    <Link
      to={`/products/${product.id}`}
      className={cn(
        "block rounded-lg border border-border bg-background p-4 no-underline",
        "transition-shadow duration-200",
        "hover:shadow-lg hover:shadow-accent/20",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      )}
    >
      {product.primaryImageUrl && (
        <img
          src={product.primaryImageUrl}
          alt={product.name}
          className="mb-3 aspect-square w-full rounded-md object-cover"
          loading="lazy"
        />
      )}
      <h3 className="mb-2 truncate text-lg font-semibold">{product.name}</h3>
      <div className="mb-2 text-xl font-bold">{product.priceDisplay}</div>
      <div
        className={cn(
          "text-sm font-medium",
          product.availability === "in_stock" ? "text-emerald-600" : "text-red-600"
        )}
      >
        {product.availability === "in_stock"
          ? t("catalog.inStock")
          : t("catalog.outOfStock")}
      </div>
    </Link>
  );
}
