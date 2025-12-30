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
        <p className="text-sm font-medium">{t("catalog.errorState")}</p>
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
      <h1 className="mb-6 text-2xl font-semibold">{t("catalog.title")}</h1>

      {/* Search input */}
      <input
        type="text"
        placeholder={t("catalog.searchPlaceholder")}
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        className="mb-6 w-full rounded-lg border border-border bg-background px-4 py-3 text-base placeholder:text-[color:var(--text-1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      />

      {/* Products grid */}
      {filteredProducts.length === 0 ? (
        <div className="py-8 text-center">
          <p className="text-sm text-[color:var(--text-1)]">
            {debouncedSearchQuery.trim()
              ? t("catalog.emptySearch")
              : t("catalog.emptyState")}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
