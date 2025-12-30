import { useMemo } from "react";
import { useProducts } from "@/hooks/useProducts";
import { useProductStore } from "@/stores/useProductStore";
import { ProductCard } from "@/components/molecules/ProductCard";
import { useDebounce } from "@/hooks/useDebounce";
import { t } from "@/i18n";

export function Products() {
  // Server state: fetched via React Query hook (calls productService internally)
  const { data: products = [], isLoading: loading, error: queryError } = useProducts();
  
  // Client state: search query from Zustand store
  const { searchQuery, setSearchQuery } = useProductStore();
  const debouncedSearchQuery = useDebounce(searchQuery, 300);

  // Client-side search filtering (debounced)
  const filteredProducts = useMemo(() => {
    if (!debouncedSearchQuery.trim()) {
      return products;
    }

    const query = debouncedSearchQuery.toLowerCase().trim();
    return products.filter((product) =>
      product.name.toLowerCase().includes(query)
    );
  }, [products, debouncedSearchQuery]);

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
        <p>{t("catalog.errorState")}</p>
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
      <h1 style={{ marginBottom: "1.5rem" }}>{t("catalog.title")}</h1>

      {/* Search input */}
      <input
        type="text"
        placeholder={t("catalog.searchPlaceholder")}
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        style={{
          width: "100%",
          padding: "0.75rem",
          fontSize: "1rem",
          border: "1px solid #ddd",
          borderRadius: "4px",
          marginBottom: "1.5rem",
        }}
      />

      {/* Products grid */}
      {filteredProducts.length === 0 ? (
        <div style={{ textAlign: "center", padding: "2rem" }}>
          <p>
            {debouncedSearchQuery.trim()
              ? t("catalog.emptySearch")
              : t("catalog.emptyState")}
          </p>
        </div>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
            gap: "1rem",
          }}
        >
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}

