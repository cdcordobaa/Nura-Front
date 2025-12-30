import { Link } from "react-router-dom";

import { useBundle } from "@/hooks/useBundle";
import { useCartStore } from "@/stores/useCartStore";
import { t } from "@/i18n";
import { formatCOPPrice } from "@/models/product";
import { parseNonEmptyParam } from "@/utils/params";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

export function BundleDetailFeature({
  bundleId,
}: {
  bundleId: string | undefined;
}) {
  const safeId = parseNonEmptyParam(bundleId);
  const addItem = useCartStore((s) => s.addItem);

  const { data, isLoading: loading, error: queryError } = useBundle(safeId);

  const error = queryError
    ? queryError instanceof Error
      ? queryError.message
      : String(queryError)
    : !data?.bundle && !loading
      ? "not_found"
      : null;

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl p-4 text-center">
        <p className="text-sm text-[color:var(--text-1)]">{t("common.loading")}</p>
      </div>
    );
  }

  if (error === "not_found" || (!data?.bundle && !loading)) {
    return (
      <div className="mx-auto max-w-3xl p-4 text-center">
        <p className="text-sm font-medium">{t("bundles.notFound")}</p>
        <Link to="/bundles" className="mt-4 inline-block">
          <Button>{t("bundles.backToBundles")}</Button>
        </Link>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-3xl p-4 text-center">
        <p className="text-sm font-medium">{t("bundles.errorState")}</p>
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

  if (!data?.bundle) {
    return null;
  }

  const { bundle, composition } = data;

  return (
    <div className="mx-auto max-w-4xl p-4">
      <Link
        to="/bundles"
        className="mb-6 inline-block text-sm font-medium text-[color:var(--color-accent)] hover:underline"
      >
        ← {t("bundles.backToBundles")}
      </Link>

      <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
        <div>
          {bundle.primaryImageUrl && (
            <img
              src={bundle.primaryImageUrl}
              alt={bundle.name}
              className="w-full rounded-lg"
              loading="lazy"
            />
          )}
          {bundle.images.length > 1 && (
            <div className="mt-2 grid grid-cols-4 gap-2">
              {bundle.images.slice(1).map((img, idx) => (
                <img
                  key={idx}
                  src={img}
                  alt={`${bundle.name} ${idx + 2}`}
                  className="aspect-square w-full rounded-lg object-cover"
                  loading="lazy"
                />
              ))}
            </div>
          )}
        </div>

        <div>
          <h1 className="text-2xl font-semibold">{bundle.name}</h1>
          <div className="mt-2 text-2xl font-semibold">{bundle.priceDisplay}</div>

          {bundle.description && (
            <p className="mt-4 text-sm leading-6 text-[color:var(--text-1)]">
              {bundle.description}
            </p>
          )}

          {bundle.tags.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {bundle.tags.map((tag) => (
                <Badge key={tag}>{tag}</Badge>
              ))}
            </div>
          )}

          {composition.length > 0 && (
            <div className="mt-6">
              <h3 className="mb-3 text-sm font-semibold">{t("bundles.includes")}</h3>
              <Card className="p-4">
                <div className="space-y-3">
                  {composition.map((item) => (
                    <div
                      key={item.product.id}
                      className="flex items-center justify-between border-b border-border pb-3 last:border-b-0 last:pb-0"
                    >
                      <div className="min-w-0">
                        <div className="truncate text-sm font-medium">
                          {item.product.name}
                          {item.quantity > 1 && (
                            <span className="ml-2 text-xs text-[color:var(--text-1)]">
                              x{item.quantity}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="shrink-0 text-sm text-[color:var(--text-1)]">
                        {formatCOPPrice(item.product.price_cents)}
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          )}

          <Button
            className="mt-6 w-full"
            onClick={() => {
              addItem("bundle", bundle.id, 1);
            }}
          >
            {t("bundles.addToCart")}
          </Button>
        </div>
      </div>
    </div>
  );
}


