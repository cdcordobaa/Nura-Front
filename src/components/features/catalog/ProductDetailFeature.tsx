import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Minus, Plus, ShoppingCart } from "lucide-react";

import { useProduct } from "@/hooks/useProduct";
import { useCartStore } from "@/stores/useCartStore";
import { t } from "@/i18n";
import { parseNonEmptyParam } from "@/utils/params";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export function ProductDetailFeature({
  productId,
}: {
  productId: string | undefined;
}) {
  const safeId = parseNonEmptyParam(productId);
  const addItem = useCartStore((s) => s.addItem);

  const { data: product, isLoading: loading, error: queryError } = useProduct(safeId);

  // Local State
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'benefits' | 'ingredients' | 'usage'>('benefits');

  // Update selected image when product loads
  useEffect(() => {
    if (product?.primaryImageUrl) {
      setSelectedImage(product.primaryImageUrl);
    }
  }, [product]);

  const handleQuantityChange = (delta: number) => {
    setQuantity((prev) => {
      const next = prev + delta;
      return next < 1 ? 1 : next > 99 ? 99 : next;
    });
  };

  const handleAddToCart = () => {
    if (product) {
      addItem("product", product.id, quantity);
      // Optional: Add toast or visual feedback here if not handled by store
    }
  };

  const error = queryError
    ? queryError instanceof Error
      ? queryError.message
      : String(queryError)
    : !product && !loading
      ? "not_found"
      : null;

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 text-center">
        <p className="text-sm text-[color:var(--text-1)]">{t("common.loading")}</p>
      </div>
    );
  }

  if (error === "not_found" || (!product && !loading)) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 text-center">
        <p className="text-lg font-medium">{t("catalog.productNotFound")}</p>
        <Link to="/products" className="mt-4 inline-block">
          <Button variant="outline">{t("catalog.backToCatalog")}</Button>
        </Link>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 text-center">
        <p className="text-lg font-medium text-red-600">{t("catalog.errorState")}</p>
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

  if (!product) return null;

  const currentImage = selectedImage || product.primaryImageUrl;
  const isOutOfStock = product.availability !== "in_stock";

  return (
    <div className="min-h-screen bg-background pb-20 pt-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

        {/* Breadcrumb */}
        <nav className="mb-8 flex items-center text-sm text-text-2">
          <Link to="/" className="hover:text-primary">Inicio</Link>
          <span className="mx-2">/</span>
          <Link to="/products" className="hover:text-primary">Productos</Link>
          <span className="mx-2">/</span>
          <span className="font-medium text-primary">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 gap-12 lg:grid-cols-2">

          {/* Left Column: Image Gallery */}
          <div className="space-y-4">
            <div className="overflow-hidden rounded-3xl bg-white p-4 shadow-sm">
              <img
                src={currentImage || "/placeholder.png"}
                alt={product.name}
                className="aspect-square w-full object-cover transition-opacity duration-300"
              />
            </div>

            {product.images.length > 1 && (
              <div className="grid grid-cols-4 gap-4">
                {product.images.map((img, idx) => (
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
                      alt={`${product.name} view ${idx + 1}`}
                      className="aspect-square w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Column: Product Info */}
          <div className="flex flex-col">
            <h1 className="mb-2 text-3xl font-bold text-primary sm:text-4xl">{product.name}</h1>

            {product.category && (
              <div className="mb-4">
                <Badge variant="outline" className="capitalize">
                  {product.category}
                </Badge>
              </div>
            )}

            <div className="mb-6 flex items-center gap-4">
              <span className="text-3xl font-bold text-secondary">{product.priceDisplay}</span>
              <Badge
                variant={isOutOfStock ? "destructive" : "accent"}
                className={cn("text-base px-3 py-1", isOutOfStock ? "" : "text-emerald-800")}
              >
                {isOutOfStock ? t("catalog.outOfStock") : t("catalog.inStock")}
              </Badge>
            </div>

            <p className="mb-8 text-lg leading-relaxed text-text-1">
              {product.description}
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
                      disabled={quantity <= 1 || isOutOfStock}
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="min-w-[2ch] text-center font-bold text-primary">{quantity}</span>
                    <button
                      onClick={() => handleQuantityChange(1)}
                      className="p-3 text-text-2 hover:text-primary disabled:opacity-50"
                      disabled={quantity >= 99 || isOutOfStock}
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
                  disabled={isOutOfStock}
                >
                  <ShoppingCart className="mr-2 h-5 w-5" />
                  {t("catalog.addToCart")}
                </Button>
              </div>
            </div>

            {/* Info Tabs */}
            <div className="mt-4">
              <div className="flex border-b border-gray-200">
                {(['benefits', 'ingredients', 'usage'] as const).map((tab) => (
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
                    {tab === 'benefits' ? 'Beneficios' :
                      tab === 'ingredients' ? 'Ingredientes' :
                        'Modo de uso'}
                  </button>
                ))}
              </div>

              <div className="py-6 text-text-1">
                {activeTab === 'benefits' && (
                  <div className="space-y-4">
                    <p>{product.description}</p>
                    <ul className="list-inside list-disc space-y-2 marker:text-accent">
                      <li>Apoya tu bienestar diario</li>
                      <li>Ingredientes 100% naturales</li>
                      <li>Formula optimizada para absorción</li>
                    </ul>
                  </div>
                )}

                {activeTab === 'ingredients' && (
                  <div className="rounded-xl bg-surface-2 p-6">
                    {product.tags && product.tags.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {product.tags.map(tag => (
                          <Badge key={tag} variant="secondary">{tag}</Badge>
                        ))}
                      </div>
                    ) : (
                      <p className="italic text-text-2">Información detallada de ingredientes próximamente.</p>
                    )}
                    <p className="mt-4 text-sm text-text-2">* Valor diario no establecido</p>
                  </div>
                )}

                {activeTab === 'usage' && (
                  <div className="space-y-4">
                    <div className="flex items-start gap-3">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent text-primary">1</div>
                      <p>Tomar 2 cápsulas al día con agua.</p>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent text-primary">2</div>
                      <p>Para mejores resultados, consumir con alimentos.</p>
                    </div>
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


