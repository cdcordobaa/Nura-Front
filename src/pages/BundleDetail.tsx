import { useParams, Link } from "react-router-dom";
import { useBundle } from "@/hooks/useBundle";
import { useCartStore } from "@/stores/useCartStore";
import { formatCOPPrice } from "@/models/product";
import { t } from "@/i18n";

export function BundleDetail() {
  const { id } = useParams<{ id: string }>();
  
  // Server state: fetched via React Query hook (calls bundleService internally)
  const { data, isLoading: loading, error: queryError } = useBundle(id);
  
  // Handle error state
  const error = queryError 
    ? (queryError instanceof Error ? queryError.message : String(queryError))
    : (!data?.bundle && !loading ? "not_found" : null);

  if (loading) {
    return (
      <div style={{ padding: "2rem", textAlign: "center" }}>
        <p>{t("common.loading")}</p>
      </div>
    );
  }

  if (error === "not_found" || (!data?.bundle && !loading)) {
    return (
      <div style={{ padding: "2rem", textAlign: "center" }}>
        <p>{t("bundles.notFound")}</p>
        <Link
          to="/bundles"
          style={{
            display: "inline-block",
            marginTop: "1rem",
            padding: "0.5rem 1rem",
            backgroundColor: "#4ecdc4",
            color: "#fff",
            textDecoration: "none",
            borderRadius: "4px",
          }}
        >
          {t("bundles.backToBundles")}
        </Link>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: "2rem", textAlign: "center" }}>
        <p>{t("bundles.errorState")}</p>
        <p style={{ color: "#c33", marginTop: "0.5rem" }}>{error}</p>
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

  // Type guard: bundle must exist at this point
  if (!data?.bundle) {
    return null;
  }

  const { bundle, composition } = data;

  return (
    <div style={{ padding: "1rem", maxWidth: "800px", margin: "0 auto" }}>
      <Link
        to="/bundles"
        style={{
          display: "inline-block",
          marginBottom: "1.5rem",
          color: "#4ecdc4",
          textDecoration: "none",
        }}
      >
        ← {t("bundles.backToBundles")}
      </Link>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "2rem" }}>
        {/* Images */}
        <div>
          {bundle.primaryImageUrl && (
            <img
              src={bundle.primaryImageUrl}
              alt={bundle.name}
              style={{
                width: "100%",
                borderRadius: "8px",
              }}
            />
          )}
          {bundle.images.length > 1 && (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(4, 1fr)",
                gap: "0.5rem",
                marginTop: "0.5rem",
              }}
            >
              {bundle.images.slice(1).map((img, idx) => (
                <img
                  key={idx}
                  src={img}
                  alt={`${bundle.name} ${idx + 2}`}
                  style={{
                    width: "100%",
                    aspectRatio: "1",
                    objectFit: "cover",
                    borderRadius: "4px",
                  }}
                />
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div>
          <h1 style={{ marginBottom: "0.5rem" }}>{bundle.name}</h1>
          <div
            style={{
              fontSize: "1.5rem",
              fontWeight: "bold",
              marginBottom: "1rem",
            }}
          >
            {bundle.priceDisplay}
          </div>
          {bundle.description && (
            <p style={{ marginBottom: "1.5rem", lineHeight: "1.6" }}>
              {bundle.description}
            </p>
          )}
          {bundle.tags.length > 0 && (
            <div style={{ marginBottom: "1.5rem" }}>
              {bundle.tags.map((tag) => (
                <span
                  key={tag}
                  style={{
                    display: "inline-block",
                    padding: "0.25rem 0.5rem",
                    marginRight: "0.5rem",
                    marginBottom: "0.5rem",
                    backgroundColor: "#f0f0f0",
                    borderRadius: "4px",
                    fontSize: "0.875rem",
                  }}
                >
                  {tag}
                </span>
              ))}
            </div>
          )}

          {/* Composition */}
          {composition.length > 0 && (
            <div style={{ marginBottom: "1.5rem" }}>
              <h3 style={{ marginBottom: "0.75rem" }}>{t("bundles.includes")}</h3>
              <div style={{ border: "1px solid #ddd", borderRadius: "4px", padding: "0.75rem" }}>
                {composition.map((item) => (
                  <div
                    key={item.product.id}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      padding: "0.5rem 0",
                      borderBottom: "1px solid #f0f0f0",
                    }}
                  >
                    <div>
                      <span style={{ fontWeight: "500" }}>{item.product.name}</span>
                      {item.quantity > 1 && (
                        <span style={{ color: "#666", marginLeft: "0.5rem" }}>
                          x{item.quantity}
                        </span>
                      )}
                    </div>
                    <div style={{ color: "#666" }}>
                      {formatCOPPrice(item.product.price_cents)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <button
            onClick={() => {
              useCartStore.getState().addItem("bundle", bundle.id, 1);
            }}
            style={{
              width: "100%",
              padding: "1rem",
              fontSize: "1.125rem",
              backgroundColor: "#4ecdc4",
              color: "#fff",
              border: "none",
              borderRadius: "4px",
              cursor: "pointer",
            }}
          >
            {t("bundles.addToCart")}
          </button>
        </div>
      </div>
    </div>
  );
}

