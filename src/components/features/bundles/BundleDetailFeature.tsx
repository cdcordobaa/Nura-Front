import { useState } from "react";
import { Link } from "react-router-dom";
import { Minus, Plus, ShoppingCart, ArrowRight } from "lucide-react";

import { useBundle } from "@/hooks/useBundle";
import { useCartStore } from "@/stores/useCartStore";
import { t } from "@/i18n";
import { formatCOPPrice } from "@/models/product";
import { parseNonEmptyParam } from "@/utils/params";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export function BundleDetailFeature({
  bundleId,
}: {
  bundleId: string | undefined;
}) {
  const safeId = parseNonEmptyParam(bundleId);
  const addItem = useCartStore((s) => s.addItem);

  // Use existing hook that fetches both bundle and composition
  const { data, isLoading: loading, error: queryError } = useBundle(safeId);

  // Local State
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<'description' | 'includes'>('description');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const error = queryError
    ? queryError instanceof Error
      ? queryError.message
      : String(queryError)
    : !data?.bundle && !loading
      ? "not_found"
      : null;

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 text-center">
        <p className="text-sm text-[color:var(--text-1)]">{t("common.loading")}</p>
      </div>
    );
  }

  if (error === "not_found" || (!data?.bundle && !loading)) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 text-center">
        <p className="text-lg font-medium">{t("bundles.notFound")}</p>
        <Link to="/bundles" className="mt-4 inline-block">
          <Button variant="outline">{t("bundles.backToBundles")}</Button>
        </Link>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 text-center">
        <p className="text-lg font-medium text-red-600">{t("bundles.errorState")}</p>
        <p className="mt-2 text-sm text-text-2">{error}</p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-4 rounded-lg border border-border bg-background px-4 py-2 text-sm font-medium hover:bg-muted"
        >
          {t("catalog.retry")}
        </button>
      </div>
    );
  }

  if (!data?.bundle) return null;

  const { bundle, composition } = data;
  const currentImage = selectedImage || bundle.primaryImageUrl;

  // Calculate Savings
  const totalValue = composition.reduce((acc, item) => {
    return acc + (item.product.price_cents * item.quantity);
  }, 0);

  const savings = totalValue - bundle.priceCents;
  const savingsPercentage = Math.round((savings / totalValue) * 100);
  const hasSavings = savings > 0;

  const handleQuantityChange = (delta: number) => {
    setQuantity((prev) => {
      const next = prev + delta;
      return next < 1 ? 1 : next > 99 ? 99 : next;
    });
  };

  const handleAddToCart = () => {
    addItem("bundle", bundle.id, quantity);
  };

  return (
    <div className="min-h-screen bg-background pb-20 pt-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

        {/* Breadcrumb */}
        <nav className="mb-8 flex items-center text-sm text-text-2">
          <Link to="/" className="hover:text-primary">Inicio</Link>
          <span className="mx-2">/</span>
          <Link to="/bundles" className="hover:text-primary">Bundles</Link>
          <span className="mx-2">/</span>
          <span className="font-medium text-primary">{bundle.name}</span>
        </nav>

        <div className="grid grid-cols-1 gap-12 lg:grid-cols-2">

          {/* Left Column: Image Gallery */}
          <div className="space-y-4">
            <div className="overflow-hidden rounded-3xl bg-white p-4 shadow-sm">
              <img
                src={currentImage || "/placeholder.png"}
                alt={bundle.name}
                className="aspect-square w-full object-cover transition-opacity duration-300"
              />
            </div>

            {bundle.images.length > 1 && (
              <div className="grid grid-cols-4 gap-4">
                {bundle.images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImage(img)}
                    className={cn(
                      "overflow-hidden rounded-xl border-2 transition-all",
                      selectedImage === img
                        ? "border-primary ring-2 ring-primary/20"
                        : "border-transparent hover:border-gray-200"
                    )}
                  >
                    <img
                      src={img}
                      alt={`${bundle.name} view ${idx + 1}`}
                      className="aspect-square w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Column: Bundle Info */}
          <div className="flex flex-col">
            <h1 className="mb-2 text-3xl font-bold text-primary sm:text-4xl">{bundle.name}</h1>

            <div className="mb-6 flex items-center gap-4">
              <span className="text-3xl font-bold text-secondary">{bundle.priceDisplay}</span>
              {hasSavings && (
                <Badge variant="accent" className="px-3 py-1 text-base">
                  Ahorras {savingsPercentage}%
                </Badge>
              )}
            </div>

            {hasSavings && (
              <p className="mb-4 text-sm text-text-2">
                Valor real: <span className="line-through">{formatCOPPrice(totalValue)}</span>
              </p>
            )}

            <p className="mb-8 text-lg leading-relaxed text-text-1">
              {bundle.description}
            </p>

            {/* Actions Area */}
            <div className="mb-10 rounded-2xl border border-black/5 bg-white p-6 shadow-sm">
              <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">

                {/* Quantity Selector */}
                <div className="flex items-center gap-4">
                  <span className="text-sm font-medium text-text-2">Cantidad:</span>
                  <div className="flex items-center rounded-full border border-gray-200 bg-surface-0">
                    <button
                      onClick={() => handleQuantityChange(-1)}
                      className="p-3 text-text-2 hover:text-primary disabled:opacity-50"
                      disabled={quantity <= 1}
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="min-w-[2ch] text-center font-bold text-primary">{quantity}</span>
                    <button
                      onClick={() => handleQuantityChange(1)}
                      className="p-3 text-text-2 hover:text-primary disabled:opacity-50"
                      disabled={quantity >= 99}
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Add to Cart Button */}
                <Button
                  size="lg"
                  className="w-full flex-1 rounded-full text-lg shadow-lg hover:shadow-xl sm:w-auto"
                  onClick={handleAddToCart}
                >
                  <ShoppingCart className="mr-2 h-5 w-5" />
                  {t("bundles.addToCart")}
                </Button>
              </div>
            </div>

            {/* Info Tabs */}
            <div className="mt-4">
              <div className="flex border-b border-gray-200">
                {(['description', 'includes'] as const).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={cn(
                      "mr-8 pb-3 text-sm font-semibold transition-all hover:text-primary",
                      activeTab === tab
                        ? "border-b-2 border-primary text-primary"
                        : "border-transparent text-text-2"
                    )}
                  >
                    {tab === 'description' ? 'Descripción' : 'Qué incluye'}
                  </button>
                ))}
              </div>

              <div className="py-6 text-text-1">
                {activeTab === 'description' && (
                  <div className="space-y-4">
                    <p>{bundle.description}</p>
                    <div className="mt-4 rounded-xl bg-surface-2 p-4">
                      <p className="text-sm italic text-text-2">
                        "La combinación perfecta para potenciar tus resultados."
                      </p>
                    </div>
                  </div>
                )}

                {activeTab === 'includes' && (
                  <div className="grid gap-4 sm:grid-cols-2">
                    {composition.map((item) => (
                      <Link key={item.product.id} to={`/product/${item.product.id}`}>
                        <div className="flex items-center gap-4 rounded-xl border border-border p-3 transition-colors hover:bg-surface-2">
                          {item.product.images?.[0] && (
                            <img
                              src={item.product.images[0]}
                              alt={item.product.name}
                              className="h-16 w-16 rounded-lg object-cover"
                            />
                          )}
                          <div>
                            <p className="font-semibold text-primary">{item.product.name}</p>
                            <p className="text-sm text-text-2">Cantidad: {item.quantity}</p>
                            <div className="mt-1 flex items-center text-xs font-medium text-secondary">
                              Ver detalle <ArrowRight className="ml-1 h-3 w-3" />
                            </div>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}


