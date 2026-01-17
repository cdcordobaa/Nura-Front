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

  // Mock categories for visual structure (to match image)
  const categories = [
    { id: "sleep", name: "Sueño", icon: "🌙" },
    { id: "phys-perf", name: "Rendimiento Físico", icon: "⚡" },
    { id: "cog-perf", name: "Rendimiento Cognitivo", icon: "🧠" },
    { id: "sexual", name: "Salud Sexual", icon: "❤️" },
  ];

  return (
    <div className="min-h-screen bg-background pb-20 pt-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8 lg:flex-row">

          {/* Sidebar (Desktop) */}
          <aside className="hidden w-64 flex-shrink-0 lg:block">
            <div className="sticky top-24 space-y-8 rounded-2xl bg-surface-0/50 p-6 shadow-sm ring-1 ring-black/5 backdrop-blur-xl">
              <div>
                <h3 className="mb-4 text-lg font-bold text-primary">Categorías</h3>
                <nav className="space-y-2">
                  {categories.map((cat) => (
                    <button
                      key={cat.id}
                      className="group flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-text-1 transition-all hover:bg-white hover:text-primary hover:shadow-sm"
                    >
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-surface-2 text-lg transition-colors group-hover:bg-accent/30">
                        {cat.icon}
                      </span>
                      {cat.name}
                    </button>
                  ))}
                </nav>
              </div>

              <div>
                <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-text-2">
                  Ordenar por
                </h3>
                <div className="relative">
                  <select className="w-full appearance-none rounded-xl border-none bg-white py-2 pl-3 pr-8 text-sm shadow-sm ring-1 ring-inset ring-black/10 focus:ring-2 focus:ring-accent">
                    <option>Más Vendidos</option>
                    <option>Precio: Menor a Mayor</option>
                    <option>Precio: Mayor a Menor</option>
                  </select>
                </div>
              </div>
            </div>
          </aside>

          {/* Main Content */}
          <main className="flex-1">
            {/* Header / Search */}
            <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h1 className="text-3xl font-bold text-primary">{t("catalog.title")}</h1>
                <p className="text-text-1">Encuentra tu equilibrio natural</p>
              </div>

              {/* Pill Search */}
              <div className="relative w-full max-w-md">
                <input
                  type="text"
                  placeholder={t("catalog.searchPlaceholder")}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full rounded-full border-none bg-white py-3 pl-12 pr-4 shadow-sm ring-1 ring-inset ring-black/5 placeholder:text-text-2 focus:ring-2 focus:ring-accent"
                />
                <span className="absolute left-4 top-3.5 text-lg text-text-2">🔍</span>
              </div>
            </div>

            {/* Products grid */}
            {filteredProducts.length === 0 ? (
              <div className="rounded-3xl bg-surface-0 p-12 text-center shadow-sm">
                <p className="text-lg text-text-1">
                  {debouncedSearchQuery.trim()
                    ? t("catalog.emptySearch")
                    : t("catalog.emptyState")}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {filteredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
