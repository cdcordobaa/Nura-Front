import { Link } from "react-router-dom";

import { useProduct } from "@/hooks/useProduct";
import { useCartStore } from "@/stores/useCartStore";
import { t } from "@/i18n";
import { parseNonEmptyParam } from "@/utils/params";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export function ProductDetailFeature({
  productId,
}: {
  productId: string | undefined;
}) {
  const safeId = parseNonEmptyParam(productId);
  const addItem = useCartStore((s) => s.addItem);

  const { data: product, isLoading: loading, error: queryError } = useProduct(safeId);

  const error = queryError
    ? queryError instanceof Error
      ? queryError.message
      : String(queryError)
    : !product && !loading
      ? "not_found"
      : null;

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl p-4 text-center">
        <p className="text-sm text-[color:var(--text-1)]">{t("common.loading")}</p>
      </div>
    );
  }

  if (error === "not_found" || (!product && !loading)) {
    return (
      <div className="mx-auto max-w-3xl p-4 text-center">
        <p className="text-sm font-medium">{t("catalog.productNotFound")}</p>
        <Link to="/products" className="mt-4 inline-block">
          <Button>{t("catalog.backToCatalog")}</Button>
        </Link>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-3xl p-4 text-center">
        <p className="text-sm font-medium">{t("catalog.errorState")}</p>
        <p className="mt-2 text-sm text-red-700">{error}</p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-4 rounded-lg border border-border bg-background px-4 py-2 text-sm font-medium hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {t("catalog.retry")}
        </button>
      </div>
    );
  }

  if (!product) {
    return null;
  }

  return (
    <div className="mx-auto max-w-4xl p-4">
      <Link
        to="/products"
        className="mb-6 inline-block text-sm font-medium text-[color:var(--color-accent)] hover:underline"
      >
        ← {t("catalog.backToCatalog")}
      </Link>

      <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
        <div>
          {product.primaryImageUrl && (
            <img
              src={product.primaryImageUrl}
              alt={product.name}
              className="w-full rounded-lg"
              loading="lazy"
            />
          )}
          {product.images.length > 1 && (
            <div className="mt-2 grid grid-cols-4 gap-2">
              {product.images.slice(1).map((img, idx) => (
                <img
                  key={idx}
                  src={img}
                  alt={`${product.name} ${idx + 2}`}
                  className="aspect-square w-full rounded-lg object-cover"
                  loading="lazy"
                />
              ))}
            </div>
          )}
        </div>

        <div>
          <h1 className="text-2xl font-semibold">{product.name}</h1>
          <div className="mt-2 text-2xl font-semibold">{product.priceDisplay}</div>

          <div className="mt-3">
            <Badge
              variant="accent"
              className={cn(
                product.availability === "in_stock" ? "text-emerald-700" : "text-red-700"
              )}
            >
              {product.availability === "in_stock"
                ? t("catalog.inStock")
                : t("catalog.outOfStock")}
            </Badge>
          </div>

          {product.description && (
            <p className="mt-4 text-sm leading-6 text-[color:var(--text-1)]">
              {product.description}
            </p>
          )}

          {product.tags.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {product.tags.map((tag) => (
                <Badge key={tag}>{tag}</Badge>
              ))}
            </div>
          )}

          <Button
            className="mt-6 w-full"
            disabled={product.availability !== "in_stock"}
            onClick={() => {
              if (product.availability === "in_stock") {
                addItem("product", product.id, 1);
              }
            }}
          >
            {t("catalog.addToCart")}
          </Button>
        </div>
      </div>
    </div>
  );
}


