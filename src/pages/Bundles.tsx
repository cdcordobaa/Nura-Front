import { useBundles } from "@/hooks/useBundles";
import { BundleCard } from "@/components/molecules/BundleCard";
import { t } from "@/i18n";

export function Bundles() {
  // Server state: fetched via React Query hook (calls bundleService internally)
  const { data: bundles = [], isLoading: loading, error: queryError } = useBundles();

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl p-4 text-center">
        <p className="text-sm text-[color:var(--text-1)]">{t("common.loading")}</p>
      </div>
    );
  }

  if (queryError) {
    const errorMessage =
      queryError instanceof Error ? queryError.message : String(queryError);
    return (
      <div className="mx-auto max-w-6xl p-4 text-center">
        <p className="text-sm font-medium">{t("bundles.errorState")}</p>
        <p className="mt-2 text-sm text-red-700">{errorMessage}</p>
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

  return (
    <div className="mx-auto max-w-6xl p-4">
      <h1 className="mb-6 text-2xl font-semibold">{t("bundles.title")}</h1>

      {/* Bundles grid */}
      {bundles.length === 0 ? (
        <div className="py-8 text-center">
          <p className="text-sm text-[color:var(--text-1)]">{t("bundles.emptyState")}</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {bundles.map((bundle) => (
            <BundleCard key={bundle.id} bundle={bundle} />
          ))}
        </div>
      )}
    </div>
  );
}
