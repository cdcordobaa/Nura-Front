import { Link } from "react-router-dom";
import { MessageCircle } from "lucide-react";

import { useCart } from "@/hooks/useCart";
import { useCartStore } from "@/stores/useCartStore";
import { t } from "@/i18n";
import { formatCOP } from "@/utils/money";
import { generateCartWhatsAppUrl } from "@/utils/whatsapp";
import { toastWarning } from "@/utils/toast";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export function CartFeature() {
  const syncing = useCartStore((state) => state.syncing);
  const syncError = useCartStore((state) => state.syncError);
  const isOnline = useCartStore((state) => state.isOnline);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const removeItem = useCartStore((state) => state.removeItem);
  const shortId = useCartStore((state) => state.shortId);

  const { data: cartData, isLoading, error } = useCart();

  const whatsappNumber = import.meta.env.VITE_WHATSAPP_NUMBER || "573001234567";
  const appOrigin = import.meta.env.VITE_APP_ORIGIN || window.location.origin;
  const whatsappUrl = shortId
    ? generateCartWhatsAppUrl(
      shortId,
      whatsappNumber,
      appOrigin,
      cartData?.lines ?? [],
      cartData?.totalDisplay ?? ""
    )
    : "#";

  if (isLoading) {
    return (
      <div className="mx-auto max-w-3xl p-4 text-center">
        <p className="text-sm text-[color:var(--text-1)]">{t("common.loading")}</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-3xl p-4 text-center">
        <p className="text-sm font-medium">{t("cart.syncError")}</p>
        <p className="mt-2 text-sm text-red-700">
          {error instanceof Error ? error.message : String(error)}
        </p>
      </div>
    );
  }

  const lines = cartData?.lines ?? [];
  const isEmpty = lines.length === 0;
  const hasUnavailableItems = cartData?.hasUnavailableItems ?? false;

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="rounded-3xl bg-surface-0/60 p-6 shadow-sm ring-1 ring-black/5 backdrop-blur-xl sm:p-8">
        <h1 className="mb-6 text-2xl font-bold text-primary">{t("cart.title")}</h1>

        {(syncing || syncError || !isOnline) && (
          <div
            className={cn(
              "mb-4 rounded-xl border px-3 py-2 text-sm",
              syncing && "border-blue-200 bg-blue-50 text-blue-800",
              !syncing && !isOnline && "border-yellow-200 bg-yellow-50 text-yellow-900",
              !syncing && isOnline && syncError && "border-red-200 bg-red-50 text-red-800"
            )}
          >
            {syncing && t("cart.syncing")}
            {!isOnline && t("cart.offline")}
            {syncError && !syncing && isOnline && `${t("cart.syncError")}: ${syncError}`}
          </div>
        )}

        {hasUnavailableItems && (
          <div className="mb-4 rounded-xl border border-yellow-200 bg-yellow-50 px-3 py-2 text-sm text-yellow-900">
            {t("cart.unavailableItemsWarning")}
          </div>
        )}

        {isEmpty ? (
          <div className="py-12 text-center">
            <p className="mb-4 text-lg font-medium text-text-1">{t("cart.empty")}</p>
            <Link to="/products">
              <Button className="w-full rounded-full sm:w-auto">{t("cart.continueShopping")}</Button>
            </Link>
          </div>
        ) : (
          <>
            <div className="mb-8 space-y-4">
              {lines.map((line) => (
                <Card
                  key={`${line.itemType}-${line.itemId}`}
                  className={cn("p-4 transition-all hover:shadow-md", !line.isAvailable && "opacity-70")}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate text-base font-semibold text-primary">{line.name}</h3>
                      <div className="mt-1 text-sm text-text-1">
                        {line.priceDisplay} · {t("cart.quantity")}: {line.quantity}
                      </div>
                      {!line.isAvailable && (
                        <div className="mt-2 text-sm text-red-700">
                          {t("cart.itemUnavailable")}
                        </div>
                      )}
                    </div>

                    <div className="shrink-0 text-right">
                      <div className="text-lg font-semibold text-primary">{line.lineTotalDisplay}</div>
                      <div className="mt-2 flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(
                              line.itemType,
                              line.itemId,
                              Math.max(0, line.quantity - 1)
                            )
                          }
                          disabled={!line.isAvailable}
                          className={cn(
                            "h-8 w-8 rounded-full border border-border text-base transition-colors",
                            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                            line.isAvailable
                              ? "bg-white hover:bg-surface-2 hover:border-secondary"
                              : "cursor-not-allowed bg-muted opacity-60"
                          )}
                        >
                          −
                        </button>
                        <span className="min-w-6 text-center text-sm font-medium">
                          {line.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(
                              line.itemType,
                              line.itemId,
                              Math.min(99, line.quantity + 1)
                            )
                          }
                          disabled={!line.isAvailable}
                          className={cn(
                            "h-8 w-8 rounded-full border border-border text-base transition-colors",
                            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                            line.isAvailable
                              ? "bg-white hover:bg-surface-2 hover:border-secondary"
                              : "cursor-not-allowed bg-muted opacity-60"
                          )}
                        >
                          +
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeItem(line.itemType, line.itemId)}
                        className="mt-3 text-sm font-medium text-red-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        {t("cart.remove")}
                      </button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>

            <Card className="border-none bg-surface-2 p-6">
              <div className="flex items-center justify-between text-xl font-bold text-primary">
                <span>{t("cart.total")}:</span>
                <span>{cartData?.totalDisplay ?? formatCOP(0)}</span>
              </div>
            </Card>

            <div className="mt-6 space-y-3">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => {
                  if (hasUnavailableItems || !shortId) {
                    e.preventDefault();
                    if (hasUnavailableItems) {
                      toastWarning(t("cart.unavailableItemsBlock"));
                    }
                  }
                }}
                className={cn(
                  "flex w-full items-center justify-center gap-2 rounded-xl px-4 py-4 text-center text-base font-bold text-white shadow-md transition-transform hover:scale-[1.02]",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  hasUnavailableItems || !shortId
                    ? "cursor-not-allowed bg-gray-400"
                    : "bg-[#25D366] hover:bg-[#20b85a]"
                )}
              >
                <MessageCircle className="h-5 w-5" aria-hidden="true" />
                {t("cart.checkout")}
              </a>

              {hasUnavailableItems && (
                <p className="text-center text-sm text-red-700">
                  {t("cart.unavailableItemsBlock")}
                </p>
              )}

              <Link
                to="/products"
                className="block text-center text-sm font-medium text-text-1 hover:text-primary hover:underline"
              >
                {t("cart.continueShopping")}
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}


