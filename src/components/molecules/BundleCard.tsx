import { Link } from "react-router-dom";
import type { BundleListItem } from "@/models/bundle";
import { t } from "@/i18n";
import { cn } from "@/lib/utils";

interface BundleCardProps {
  bundle: BundleListItem;
}

export function BundleCard({ bundle }: BundleCardProps) {
  return (
    <Link
      to={`/bundles/${bundle.id}`}
      className={cn(
        "block rounded-lg border border-border bg-background p-4 no-underline",
        "transition-shadow duration-200",
        "hover:shadow-lg hover:shadow-accent/20",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      )}
    >
      {bundle.primaryImageUrl && (
        <img
          src={bundle.primaryImageUrl}
          alt={bundle.name}
          className="mb-3 aspect-square w-full rounded-md object-cover"
          loading="lazy"
        />
      )}
      <h3 className="mb-2 truncate text-lg font-semibold">{bundle.name}</h3>
      <div className="mb-2 text-xl font-bold">{bundle.priceDisplay}</div>
      <div className="text-sm font-medium text-accent">{t("bundles.package")}</div>
    </Link>
  );
}
