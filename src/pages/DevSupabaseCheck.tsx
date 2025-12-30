import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { t } from "@/i18n";

/**
 * Dev-only page to verify Supabase public connectivity.
 * Tests anonymous cart creation via RPC (no auth required).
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
      const { data, error: rpcError } = await supabase.rpc("create_cart", {
        p_expires_in_hours: 72,
      });

      if (rpcError) {
        setError(`Error: ${rpcError.message}`);
        return;
      }

      if (data && data.length > 0) {
        const cart = data[0];
        setResult(
          `✅ Cart created successfully!\n` +
            `Cart ID: ${cart.cart_id}\n` +
            `Short ID: ${cart.short_id}`
        );
      } else {
        setError("No data received from RPC");
      }
    } catch (err) {
      setError(`Exception: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: "2rem", maxWidth: "600px", margin: "0 auto" }}>
      <h1>Supabase Verification (Dev Only)</h1>
      <p>This page verifies public connectivity with Supabase without authentication.</p>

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
        {loading ? t("common.loading") : "Test Create Cart"}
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
          <strong>Error:</strong> {error}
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

