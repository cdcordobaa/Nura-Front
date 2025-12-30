import { Link } from "react-router-dom";
import { ShoppingCart } from "lucide-react";

import { useCartStore } from "@/stores/useCartStore";
import { t } from "@/i18n";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export function Home() {
  const itemCount = useCartStore((state) => state.getItemCount());

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 text-center">
      {/* Cart link header */}
      <div className="mb-8 flex justify-end">
        <Link
          to="/cart"
          className={cn(
            "inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white",
            "transition-shadow duration-200",
            "hover:shadow-lg hover:shadow-accent/30",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          )}
        >
          <ShoppingCart className="h-4 w-4" aria-hidden="true" />
          {t("cart.title")}
          {itemCount > 0 && (
            <span className="ml-1 rounded-full bg-white/20 px-2 py-0.5 text-xs">
              {itemCount}
            </span>
          )}
        </Link>
      </div>

      {/* Hero */}
      <h1 className="mb-4 text-3xl font-bold text-[color:var(--color-primary)] sm:text-4xl">
        {t("common.appName")}
      </h1>
      <p className="mb-8 text-lg text-[color:var(--text-1)]">{t("home.welcome")}</p>

      {/* CTAs */}
      <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
        <Link to="/products">
          <Button className="w-48">{t("catalog.title")}</Button>
        </Link>
        <Link to="/bundles">
          <Button variant="outline" className="w-48">
            {t("bundles.title")}
          </Button>
        </Link>
      </div>
    </div>
  );
}
