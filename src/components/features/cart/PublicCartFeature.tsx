import { Link } from "react-router-dom";
import { MessageCircle } from "lucide-react";

import { usePublicCart } from "@/hooks/usePublicCart";
import { generateCartWhatsAppUrl } from "@/utils/whatsapp";
import { t } from "@/i18n";
import { parseNonEmptyParam } from "@/utils/params";
import { toastWarning } from "@/utils/toast";
import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";

export function PublicCartFeature({ shortId }: { shortId: string | undefined }) {
  const safeShortId = parseNonEmptyParam(shortId);
  const { data: cartData, isLoading, error, refetch } = usePublicCart(safeShortId);

  const whatsappNumber = import.meta.env.VITE_WHATSAPP_NUMBER;
  const appOrigin = import.meta.env.VITE_APP_ORIGIN || window.location.origin;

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
        <button
          type="button"
          onClick={() => refetch()}
          className="mt-4 rounded-lg border border-border bg-background px-4 py-2 text-sm font-medium hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {t("catalog.retry")}
        </button>
      </div>
    );
  }

  if (!cartData || !cartData.metadata || cartData.lines.length === 0) {
    return (
      <div className="mx-auto max-w-3xl p-4 text-center">
        <p className="text-lg font-medium">{t("cart.notFound")}</p>
        <Link
          to="/products"
          className="mt-4 inline-block rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {t("catalog.title")}
        </Link>
      </div>
    );
  }

  const { lines, totalDisplay, hasUnavailableItems } = cartData;
  const whatsappUrl =
    safeShortId && whatsappNumber
      ? generateCartWhatsAppUrl(
        safeShortId,
        whatsappNumber,
        appOrigin,
        lines ?? [],
        totalDisplay ?? ""
      )
      : "#";

  return (
    <div className="mx-auto max-w-3xl p-4">
      <h1 className="mb-6 text-2xl font-semibold">{t("cart.title")}</h1>

      {hasUnavailableItems && (
        <div className="mb-4 rounded-lg border border-yellow-200 bg-yellow-50 px-3 py-2 text-sm text-yellow-900">
          {t("cart.unavailableItemsWarning")}
        </div>
      )}

      <div className="mb-8 space-y-4">
        {lines.map((line) => (
          <Card
            key={`${line.itemType}-${line.itemId}`}
            className={cn("p-4", !line.isAvailable && "opacity-70")}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0 flex-1">
                <h3 className="truncate text-base font-semibold">{line.name}</h3>
                <div className="mt-1 text-sm text-[color:var(--text-1)]">
                  {line.priceDisplay} · {t("cart.quantity")}: {line.quantity}
                </div>
                {!line.isAvailable && (
                  <div className="mt-2 text-sm text-red-700">
                    {t("cart.itemUnavailable")}
                  </div>
                )}
              </div>
              <div className="shrink-0 text-right">
                <div className="text-lg font-semibold">{line.lineTotalDisplay}</div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <Card className="border-[color:var(--color-accent)] bg-[color:var(--surface-1)] p-6">
        <div className="flex items-center justify-between text-xl font-semibold">
          <span>{t("cart.total")}:</span>
          <span>{totalDisplay}</span>
        </div>
      </Card>

      <div className="mt-6 space-y-3">
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => {
            if (hasUnavailableItems) {
              e.preventDefault();
              toastWarning(t("cart.unavailableItemsBlock"));
            }
          }}
          className={cn(
            "flex w-full items-center justify-center gap-2 rounded-lg px-4 py-3 text-center text-base font-semibold text-white",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            hasUnavailableItems ? "cursor-not-allowed bg-gray-400" : "bg-[#25D366] hover:opacity-95"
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
          className="block text-center text-sm font-medium text-[color:var(--color-accent)] hover:underline"
        >
          {t("cart.continueShopping")}
        </Link>
      </div>
    </div>
  );
}


