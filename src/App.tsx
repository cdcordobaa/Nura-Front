import { BrowserRouter, Routes, Route } from "react-router-dom";
import { useEffect } from "react";
import { Toaster } from "sonner";
import { Home } from "@/pages/Home";
import { Products } from "@/pages/Products";
import { ProductDetail } from "@/pages/ProductDetail";
import { Bundles } from "@/pages/Bundles";
import { BundleDetail } from "@/pages/BundleDetail";
import { Cart } from "@/pages/Cart";
import { PublicCart } from "@/pages/PublicCart";
import { DevSupabaseCheck } from "@/pages/DevSupabaseCheck";
import { useCartStore } from "@/stores/useCartStore";

function App() {
  const initializeCart = useCartStore((state) => state.initializeCart);
  const isDev =
    import.meta.env.VITE_DEV_MODE === "true" ||
    import.meta.env.MODE === "development";

  // Initialize cart on app load
  useEffect(() => {
    initializeCart();
  }, [initializeCart]);

  return (
    <BrowserRouter>
      <Toaster richColors position="top-center" />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/products" element={<Products />} />
        <Route path="/products/:id" element={<ProductDetail />} />
        <Route path="/bundles" element={<Bundles />} />
        <Route path="/bundles/:id" element={<BundleDetail />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/cart/:shortId" element={<PublicCart />} />
        {isDev && (
          <Route path="/dev/supabase-check" element={<DevSupabaseCheck />} />
        )}
      </Routes>
    </BrowserRouter>
  );
}

export default App;

