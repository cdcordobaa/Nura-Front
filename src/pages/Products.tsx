import { useState, useMemo } from "react";
import { useProducts } from "@/hooks/useProducts";
import { ProductCard } from "@/components/molecules/ProductCard";
import { t } from "@/i18n";
import { cn } from "@/lib/utils";

export function Products() {
  // Server state
  const { data: products = [], isLoading: loading, error: queryError } = useProducts();

  // Client state: category filter
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  // Filter products by category (if selected)
  const filteredProducts = useMemo(() => {
    if (!selectedCategory) return products;
    // Normalize comparison: check if product.category includes the selected key or matches
    // This is robust against "Sleep" vs "sueño" etc if we normalize, but for now exact match or partial
    // We assume the DB has consistent values. If not, "Todos" works.
    return products.filter((product) =>
      product.category?.toLowerCase() === selectedCategory.toLowerCase()
    );
  }, [products, selectedCategory]);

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

  // Categories configurations
  const categories = [
    { id: null, name: "Todos", icon: "✨" }, // null id = All
    { id: "sueño", name: "Sueño", icon: "🌙" },
    { id: "rendimiento", name: "Rendimiento", icon: "⚡" },
    { id: "cognitivo", name: "Cognitivo", icon: "🧠" },
    { id: "sexual", name: "Salud Sexual", icon: "❤️" },
  ];

  return (
    <div className="min-h-screen bg-background pb-20 pt-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

        {/* Header (Simplified) */}
        <div className="mb-8 text-center sm:text-left">
          <h1 className="text-3xl font-bold text-primary">{t("catalog.title")}</h1>
          <p className="text-text-1">Encuentra tu equilibrio natural</p>
        </div>

        {/* Sticky Filter Bar */}
        <div className="sticky top-[72px] z-20 -mx-4 mb-8 overflow-x-auto bg-background/80 px-4 py-4 backdrop-blur-lg sm:mx-0 sm:rounded-2xl sm:border sm:border-black/5 sm:bg-white/50 sm:px-6">
          <div className="flex gap-3 sm:flex-wrap">
            {categories.map((cat) => (
              <button
                key={cat.name}
                onClick={() => setSelectedCategory(cat.id)}
                className={cn(
                  "flex flex-shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-all",
                  selectedCategory === cat.id
                    ? "bg-accent text-primary shadow-sm scale-105"
                    : "bg-surface-0 text-text-1 hover:bg-surface-2"
                )}
              >
                <span>{cat.icon}</span>
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* Products Grid */}
        {filteredProducts.length === 0 ? (
          <div className="rounded-3xl bg-surface-0 p-12 text-center shadow-sm">
            <p className="text-lg text-text-1">
              No hay productos en esta categoría.
            </p>
            <button
              onClick={() => setSelectedCategory(null)}
              className="mt-4 text-primary underline hover:text-primary/80"
            >
              Ver todos los productos
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
