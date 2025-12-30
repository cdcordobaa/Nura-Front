import { useState } from "react";
import { cartService } from "@/services/cartService";
import { t } from "@/i18n";

/**
 * Dev-only page to verify Supabase public connectivity.
 * Tests anonymous cart creation via RPC (no auth required).
 * 
 * Note: This dev page calls the service directly for testing purposes.
 * In production features, cart operations should go through React Query hooks + Zustand store.
 */
export function DevSupabaseCheck() {
  const [result, setResult] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const testCreateCart = async () => {
    setLoading(true);
    setError(null);
    setResult("");

    try {
      const cart = await cartService.createCart(72);
      setResult(
        t("dev.cartCreatedSuccess", {
          cartId: cart.cart_id,
          shortId: cart.short_id,
        })
      );
    } catch (err) {
      setError(`Exception: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: "2rem", maxWidth: "600px", margin: "0 auto" }}>
      <h1>{t("dev.supabaseCheckTitle")}</h1>
      <p>{t("dev.supabaseCheckDescription")}</p>

      <button
        onClick={testCreateCart}
        disabled={loading}
        style={{
          padding: "0.75rem 1.5rem",
          fontSize: "1rem",
          marginTop: "1rem",
          cursor: loading ? "not-allowed" : "pointer",
        }}
      >
        {loading ? t("common.loading") : t("dev.testCreateCart")}
      </button>

      {error && (
        <div
          style={{
            marginTop: "1rem",
            padding: "1rem",
            backgroundColor: "#fee",
            border: "1px solid #fcc",
            borderRadius: "4px",
            color: "#c33",
          }}
        >
          <strong>{t("dev.error")}:</strong> {error}
        </div>
      )}

      {result && (
        <div
          style={{
            marginTop: "1rem",
            padding: "1rem",
            backgroundColor: "#efe",
            border: "1px solid #cfc",
            borderRadius: "4px",
            color: "#3c3",
            whiteSpace: "pre-wrap",
          }}
        >
          {result}
        </div>
      )}
    </div>
  );
}

