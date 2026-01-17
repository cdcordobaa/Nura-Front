import { Link } from "react-router-dom";
import { ShoppingCart } from "lucide-react";

import { useCartStore } from "@/stores/useCartStore";
import { t } from "@/i18n";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export function Home() {
  const itemCount = useCartStore((state) => state.getItemCount());

  return (
    <div className="min-h-screen bg-background pb-20">
      {/* Header / Nav Placeholder (Visual) */}
      <header className="sticky top-0 z-30 flex items-center justify-between bg-surface-0/80 px-6 py-4 backdrop-blur-md">
        <div className="text-xl font-bold text-primary">NutriBundles</div>
        <Link
          to="/cart"
          className="relative rounded-full bg-surface-2 p-2 text-primary transition-transform hover:scale-105"
        >
          <ShoppingCart className="h-6 w-6" />
          {itemCount > 0 && (
            <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-secondary text-xs font-bold text-white shadow-sm">
              {itemCount}
            </span>
          )}
        </Link>
      </header>

      <main className="mx-auto max-w-6xl px-4 pt-8">
        {/* Hero Section */}
        <section className="mb-12 rounded-3xl bg-surface-2 p-8 text-center sm:p-16 sm:text-left">
          <div className="max-w-2xl">
            <h1 className="mb-4 text-4xl font-bold leading-tight text-primary sm:text-5xl">
              Potencia tu <span className="text-secondary">bienestar</span> con L-Teanina 🌿
            </h1>
            <p className="mb-8 text-lg text-text-1">
              Enfoca, relaja y equilibra. Suplementos premium para tus rutinas diarias.
            </p>

            {/* Search Bar (Visual) */}
            <div className="relative max-w-md">
              <input
                type="text"
                placeholder="Buscar suplementos, bundles, ingredientes..."
                className="w-full rounded-full border-none bg-white py-3 pl-12 pr-4 shadow-sm placeholder:text-text-2 focus:ring-2 focus:ring-accent"
              />
              <span className="absolute left-4 top-3.5 text-text-2">🔍</span>
            </div>
          </div>
        </section>

        {/* Categories Pills */}
        <section className="mb-12">
          <h2 className="mb-6 text-xl font-semibold text-primary">Categorías</h2>
          <div className="flex flex-wrap gap-3">
            {[
              { name: "Sueño", bg: "bg-accent/30", text: "text-primary" },
              { name: "Rendimiento Físico", bg: "bg-white", text: "text-text-1" },
              { name: "Rendimiento Cognitivo", bg: "bg-white", text: "text-text-1" },
              { name: "Salud Sexual", bg: "bg-white", text: "text-text-1" },
            ].map((cat) => (
              <Link
                key={cat.name}
                to="/products"
                className={cn(
                  "flex items-center gap-2 rounded-xl px-4 py-3 font-medium shadow-sm transition-transform hover:scale-105",
                  cat.bg,
                  cat.text
                )}
              >
                {cat.name === "Sueño" && <span>🌙</span>}
                {cat.name}
              </Link>
            ))}
          </div>
        </section>

        {/* CTAs / Bundles Teaser */}
        <section className="mb-12">
          <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
            <div>
              <h2 className="text-2xl font-bold text-primary">Mejora tus días con nuestros bundles</h2>
            </div>
            <Link to="/bundles">
              <Button size="lg" className="rounded-full">Ver todos los bundles</Button>
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
