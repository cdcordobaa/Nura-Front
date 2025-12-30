import { useParams, Link } from "react-router-dom";
import { useProduct } from "@/hooks/useProduct";
import { useCartStore } from "@/stores/useCartStore";
import { t } from "@/i18n";

export function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  
  // Server state: fetched via React Query hook (calls productService internally)
  const { data: product, isLoading: loading, error: queryError } = useProduct(id);
  
  // Handle error state
  const error = queryError 
    ? (queryError instanceof Error ? queryError.message : String(queryError))
    : (!product && !loading ? "not_found" : null);

  if (loading) {
    return (
      <div style={{ padding: "2rem", textAlign: "center" }}>
        <p>{t("common.loading")}</p>
      </div>
    );
  }

  if (error === "not_found" || (!product && !loading)) {
    return (
      <div style={{ padding: "2rem", textAlign: "center" }}>
        <p>{t("catalog.productNotFound")}</p>
        <Link
          to="/products"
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
          {t("catalog.backToCatalog")}
        </Link>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: "2rem", textAlign: "center" }}>
        <p>{t("catalog.errorState")}</p>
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

  // Type guard: product must exist at this point
  if (!product) {
    return null;
  }

  return (
    <div style={{ padding: "1rem", maxWidth: "800px", margin: "0 auto" }}>
      <Link
        to="/products"
        style={{
          display: "inline-block",
          marginBottom: "1.5rem",
          color: "#4ecdc4",
          textDecoration: "none",
        }}
      >
        ← {t("catalog.backToCatalog")}
      </Link>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "2rem" }}>
        {/* Images */}
        <div>
          {product.primaryImageUrl && (
            <img
              src={product.primaryImageUrl}
              alt={product.name}
              style={{
                width: "100%",
                borderRadius: "8px",
              }}
            />
          )}
          {product.images.length > 1 && (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(4, 1fr)",
                gap: "0.5rem",
                marginTop: "0.5rem",
              }}
            >
              {product.images.slice(1).map((img, idx) => (
                <img
                  key={idx}
                  src={img}
                  alt={`${product.name} ${idx + 2}`}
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
          <h1 style={{ marginBottom: "0.5rem" }}>{product.name}</h1>
          <div
            style={{
              fontSize: "1.5rem",
              fontWeight: "bold",
              marginBottom: "1rem",
            }}
          >
            {product.priceDisplay}
          </div>
          <div
            style={{
              marginBottom: "1rem",
              color: product.availability === "in_stock" ? "#3c3" : "#c33",
            }}
          >
            {product.availability === "in_stock"
              ? t("catalog.inStock")
              : t("catalog.outOfStock")}
          </div>
          {product.description && (
            <p style={{ marginBottom: "1.5rem", lineHeight: "1.6" }}>
              {product.description}
            </p>
          )}
          {product.tags.length > 0 && (
            <div style={{ marginBottom: "1.5rem" }}>
              {product.tags.map((tag) => (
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
          <button
            disabled={product.availability === "out_of_stock"}
            onClick={() => {
              if (product.availability === "in_stock") {
                useCartStore.getState().addItem("product", product.id, 1);
              }
            }}
            style={{
              width: "100%",
              padding: "1rem",
              fontSize: "1.125rem",
              backgroundColor:
                product.availability === "in_stock" ? "#4ecdc4" : "#ccc",
              color: "#fff",
              border: "none",
              borderRadius: "4px",
              cursor:
                product.availability === "in_stock" ? "pointer" : "not-allowed",
            }}
          >
            {t("catalog.addToCart")}
          </button>
        </div>
      </div>
    </div>
  );
}

