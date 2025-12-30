import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Home } from "@/pages/Home";
import { DevSupabaseCheck } from "@/pages/DevSupabaseCheck";

function App() {
  const isDev = import.meta.env.VITE_DEV_MODE === "true" || import.meta.env.DEV;

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        {isDev && <Route path="/dev/supabase-check" element={<DevSupabaseCheck />} />}
      </Routes>
    </BrowserRouter>
  );
}

export default App;

