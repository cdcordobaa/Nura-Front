import { useState, useEffect, useMemo } from "react";
import { productService } from "@/services/productService";
import { mapProductToListItem } from "@/models/product";
import type { ProductListItem } from "@/models/product";
import { ProductCard } from "@/components/molecules/ProductCard";
import { useDebounce } from "@/hooks/useDebounce";
import { t } from "@/i18n";

export function Products() {
  const [products, setProducts] = useState<ProductListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearchQuery = useDebounce(searchQuery, 300);

  useEffect(() => {
    async function fetchProducts() {
      try {
        setLoading(true);
        setError(null);
        const data = await productService.getAll();
        setProducts(data.map(mapProductToListItem));
      } catch (err) {
        setError(err instanceof Error ? err.message : String(err));
      } finally {
        setLoading(false);
      }
    }

    fetchProducts();
  }, []);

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

