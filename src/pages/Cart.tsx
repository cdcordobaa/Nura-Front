import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useCart } from "@/hooks/useCart";
import { useCartStore } from "@/stores/useCartStore";
import { generateCartWhatsAppUrl } from "@/utils/whatsapp";
import { t } from "@/i18n";
import { formatCOP } from "@/utils/money";

export function Cart() {
  const syncing = useCartStore((state) => state.syncing);
  const syncError = useCartStore((state) => state.syncError);
  const isOnline = useCartStore((state) => state.isOnline);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const removeItem = useCartStore((state) => state.removeItem);
  const initializeCart = useCartStore((state) => state.initializeCart);
  const shortId = useCartStore((state) => state.shortId);
  
  const { data: cartData, isLoading, error } = useCart();
  
  // Get WhatsApp number from env (default to placeholder)
  const whatsappNumber = import.meta.env.VITE_WHATSAPP_NUMBER || "573001234567";
  const appOrigin = import.meta.env.VITE_APP_ORIGIN || window.location.origin;
  const whatsappUrl = shortId 
    ? generateCartWhatsAppUrl(shortId, whatsappNumber, appOrigin)
    : "#";

  // Initialize cart on mount
  useEffect(() => {
    initializeCart();
  }, [initializeCart]);

  if (isLoading) {
    return (
      <div style={{ padding: "2rem", textAlign: "center" }}>
        <p>{t("common.loading")}</p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: "2rem", textAlign: "center" }}>
        <p>{t("cart.syncError")}</p>
        <p style={{ color: "#c33", marginTop: "0.5rem" }}>
          {error instanceof Error ? error.message : String(error)}
        </p>
      </div>
    );
  }

  const lines = cartData?.lines ?? [];
  const isEmpty = lines.length === 0;
  const hasUnavailableItems = cartData?.hasUnavailableItems ?? false;

  return (
    <div style={{ padding: "1rem", maxWidth: "800px", margin: "0 auto" }}>
      <h1 style={{ marginBottom: "1.5rem" }}>{t("cart.title")}</h1>

      {/* Sync status */}
      {(syncing || syncError || !isOnline) && (
        <div
          style={{
            padding: "0.75rem",
            marginBottom: "1rem",
            borderRadius: "4px",
            backgroundColor: syncing ? "#e3f2fd" : !isOnline ? "#fff3cd" : "#fee",
            color: syncing ? "#1976d2" : !isOnline ? "#856404" : "#c33",
          }}
        >
          {syncing && t("cart.syncing")}
          {!isOnline && t("cart.offline")}
          {syncError && !syncing && isOnline && `${t("cart.syncError")}: ${syncError}`}
        </div>
      )}

      {/* Unavailable items warning */}
      {hasUnavailableItems && (
        <div
          style={{
            padding: "0.75rem",
            marginBottom: "1rem",
            borderRadius: "4px",
            backgroundColor: "#fff3cd",
            color: "#856404",
          }}
        >
          {t("cart.unavailableItemsWarning")}
        </div>
      )}

      {isEmpty ? (
        <div style={{ textAlign: "center", padding: "3rem" }}>
          <p style={{ fontSize: "1.25rem", marginBottom: "1rem" }}>{t("cart.empty")}</p>
          <Link
            to="/products"
            style={{
              display: "inline-block",
              padding: "0.75rem 1.5rem",
              backgroundColor: "#4ecdc4",
              color: "#fff",
              textDecoration: "none",
              borderRadius: "4px",
            }}
          >
            {t("cart.continueShopping")}
          </Link>
        </div>
      ) : (
        <>
          {/* Cart lines */}
          <div style={{ marginBottom: "2rem" }}>
            {lines.map((line) => (
              <div
                key={`${line.itemType}-${line.itemId}`}
                style={{
                  display: "flex",
                  gap: "1rem",
                  padding: "1rem",
                  border: "1px solid #ddd",
                  borderRadius: "8px",
                  marginBottom: "1rem",
                  backgroundColor: line.isAvailable ? "#fff" : "#f5f5f5",
                }}
              >
                <div style={{ flex: 1 }}>
                  <h3 style={{ margin: "0 0 0.5rem 0" }}>{line.name}</h3>
                  <div style={{ marginBottom: "0.5rem" }}>
                    {line.priceDisplay} {t("cart.quantity")}: {line.quantity}
                  </div>
                  {!line.isAvailable && (
                    <div style={{ color: "#c33", fontSize: "0.875rem" }}>
                      {t("cart.itemUnavailable")}
                    </div>
                  )}
                </div>
                <div style={{ textAlign: "right", minWidth: "120px" }}>
                  <div style={{ fontSize: "1.25rem", fontWeight: "bold", marginBottom: "0.5rem" }}>
                    {line.lineTotalDisplay}
                  </div>
                  <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
                    <button
                      onClick={() => updateQuantity(line.itemType, line.itemId, Math.max(0, line.quantity - 1))}
                      disabled={!line.isAvailable}
                      style={{
                        padding: "0.25rem 0.5rem",
                        fontSize: "1rem",
                        cursor: line.isAvailable ? "pointer" : "not-allowed",
                      }}
                    >
                      −
                    </button>
                    <span>{line.quantity}</span>
                    <button
                      onClick={() => updateQuantity(line.itemType, line.itemId, Math.min(99, line.quantity + 1))}
                      disabled={!line.isAvailable}
                      style={{
                        padding: "0.25rem 0.5rem",
                        fontSize: "1rem",
                        cursor: line.isAvailable ? "pointer" : "not-allowed",
                      }}
                    >
                      +
                    </button>
                  </div>
                  <button
                    onClick={() => removeItem(line.itemType, line.itemId)}
                    style={{
                      marginTop: "0.5rem",
                      padding: "0.25rem 0.5rem",
                      fontSize: "0.875rem",
                      color: "#c33",
                      backgroundColor: "transparent",
                      border: "1px solid #c33",
                      borderRadius: "4px",
                      cursor: "pointer",
                    }}
                  >
                    {t("cart.remove")}
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Total */}
          <div
            style={{
              padding: "1.5rem",
              border: "2px solid #4ecdc4",
              borderRadius: "8px",
              backgroundColor: "#f0fdfd",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                fontSize: "1.5rem",
                fontWeight: "bold",
              }}
            >
              <span>{t("cart.total")}:</span>
              <span>{cartData?.totalDisplay ?? formatCOP(0)}</span>
            </div>
          </div>

          {/* Actions */}
          <div style={{ marginTop: "1.5rem", display: "flex", flexDirection: "column", gap: "1rem" }}>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => {
                if (hasUnavailableItems || !shortId) {
                  e.preventDefault();
                  if (hasUnavailableItems) {
                    alert(t("cart.unavailableItemsBlock"));
                  }
                }
              }}
              style={{
                padding: "1rem",
                textAlign: "center",
                backgroundColor: hasUnavailableItems || !shortId ? "#ccc" : "#25D366",
                color: "#fff",
                textDecoration: "none",
                borderRadius: "4px",
                fontSize: "1.125rem",
                fontWeight: "bold",
                cursor: hasUnavailableItems || !shortId ? "not-allowed" : "pointer",
              }}
            >
              {t("cart.checkout")}
            </a>
            {hasUnavailableItems && (
              <p style={{ textAlign: "center", color: "#c33", fontSize: "0.875rem" }}>
                {t("cart.unavailableItemsBlock")}
              </p>
            )}
            <Link
              to="/products"
              style={{
                padding: "0.75rem",
                textAlign: "center",
                backgroundColor: "#f5f5f5",
                color: "#333",
                textDecoration: "none",
                borderRadius: "4px",
              }}
            >
              {t("cart.continueShopping")}
            </Link>
          </div>
        </>
      )}
    </div>
  );
}

