import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Home } from "@/pages/Home";
import { Products } from "@/pages/Products";
import { ProductDetail } from "@/pages/ProductDetail";
import { DevSupabaseCheck } from "@/pages/DevSupabaseCheck";

function App() {
  const isDev =
    import.meta.env.VITE_DEV_MODE === "true" ||
    import.meta.env.MODE === "development";

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/products" element={<Products />} />
        <Route path="/products/:id" element={<ProductDetail />} />
        {isDev && <Route path="/dev/supabase-check" element={<DevSupabaseCheck />} />}
      </Routes>
    </BrowserRouter>
  );
}

export default App;

