import { useBundles } from "@/hooks/useBundles";
import { BundleCard } from "@/components/molecules/BundleCard";
import { t } from "@/i18n";

export function Bundles() {
  // Server state: fetched via React Query hook (calls bundleService internally)
  const { data: bundles = [], isLoading: loading, error: queryError } = useBundles();

  if (loading) {
    return (
      <div style={{ padding: "2rem", textAlign: "center" }}>
        <p>{t("common.loading")}</p>
      </div>
    );
  }

  if (queryError) {
    const errorMessage = queryError instanceof Error ? queryError.message : String(queryError);
    return (
      <div style={{ padding: "2rem", textAlign: "center" }}>
        <p>{t("bundles.errorState")}</p>
        <p style={{ color: "#c33", marginTop: "0.5rem" }}>{errorMessage}</p>
        <button
          onClick={() => window.location.reload()}
          style={{
            marginTop: "1rem",
            padding: "0.5rem 1rem",
            cursor: "pointer",
          }}
        >
          {t("catalog.retry")}
        </button>
      </div>
    );
  }

  return (
    <div style={{ padding: "1rem", maxWidth: "1200px", margin: "0 auto" }}>
      <h1 style={{ marginBottom: "1.5rem" }}>{t("bundles.title")}</h1>

      {/* Bundles grid */}
      {bundles.length === 0 ? (
        <div style={{ textAlign: "center", padding: "2rem" }}>
          <p>{t("bundles.emptyState")}</p>
        </div>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
            gap: "1rem",
          }}
        >
          {bundles.map((bundle) => (
            <BundleCard key={bundle.id} bundle={bundle} />
          ))}
        </div>
      )}
    </div>
  );
}

