import { useParams, Link } from "react-router-dom";
import { usePublicCart } from "@/hooks/usePublicCart";
import { generateCartWhatsAppUrl } from "@/utils/whatsapp";
import { t } from "@/i18n";

/**
 * Public cart page accessible via /cart/:shortId
 * 
 * This page displays a cart that can be shared via short_id.
 * It fetches data directly from Supabase with live pricing.
 */
export function PublicCart() {
  const { shortId } = useParams<{ shortId: string }>();
  const { data: cartData, isLoading, error, refetch } = usePublicCart(shortId);

  // Get WhatsApp number from env (default to placeholder)
  const whatsappNumber = import.meta.env.VITE_WHATSAPP_NUMBER;
  const appOrigin = import.meta.env.VITE_APP_ORIGIN || window.location.origin;

  if (isLoading) {
    return (
      <div style={{ padding: "2rem", textAlign: "center" }}>
        <p>{t("common.loading")}</p>
      </div>
    );
  }

  // Handle error state
  if (error) {
    return (
      <div style={{ padding: "2rem", textAlign: "center" }}>
        <p>{t("cart.syncError")}</p>
        <p style={{ color: "#c33", marginTop: "0.5rem" }}>
          {error instanceof Error ? error.message : String(error)}
        </p>
        <button
          onClick={() => refetch()}
          style={{
            marginTop: "1rem",
            padding: "0.5rem 1rem",
            cursor: "pointer",
          }}
        >
          {t("catalog.retry")}
        </button>
      </div>
    );
  }

  // Handle not found (empty cart or invalid shortId)
  if (!cartData || !cartData.metadata || cartData.lines.length === 0) {
    return (
      <div style={{ padding: "2rem", textAlign: "center" }}>
        <p style={{ fontSize: "1.25rem", marginBottom: "1rem" }}>
          {t("cart.notFound")}
        </p>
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
          {t("catalog.title")}
        </Link>
      </div>
    );
  }

  const { lines, totalDisplay, hasUnavailableItems, metadata } = cartData;
  const whatsappUrl = generateCartWhatsAppUrl(shortId!, whatsappNumber, appOrigin);

  return (
    <div style={{ padding: "1rem", maxWidth: "800px", margin: "0 auto" }}>
      <h1 style={{ marginBottom: "1.5rem" }}>{t("cart.title")}</h1>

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
              <div style={{ fontSize: "1.25rem", fontWeight: "bold" }}>
                {line.lineTotalDisplay}
              </div>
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
          <span>{totalDisplay}</span>
        </div>
      </div>

      {/* Checkout button */}
      <div style={{ marginTop: "1.5rem" }}>
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => {
            if (hasUnavailableItems) {
              e.preventDefault();
              alert(t("cart.unavailableItemsBlock"));
            }
          }}
          style={{
            display: "block",
            padding: "1rem",
            textAlign: "center",
            backgroundColor: hasUnavailableItems ? "#ccc" : "#25D366",
            color: "#fff",
            textDecoration: "none",
            borderRadius: "4px",
            fontSize: "1.125rem",
            fontWeight: "bold",
            cursor: hasUnavailableItems ? "not-allowed" : "pointer",
          }}
        >
          {t("cart.checkout")}
        </a>
        {hasUnavailableItems && (
          <p style={{ marginTop: "0.5rem", textAlign: "center", color: "#c33", fontSize: "0.875rem" }}>
            {t("cart.unavailableItemsBlock")}
          </p>
        )}
      </div>

      {/* Continue shopping */}
      <div style={{ marginTop: "1rem", textAlign: "center" }}>
        <Link
          to="/products"
          style={{
            color: "#4ecdc4",
            textDecoration: "none",
          }}
        >
          {t("cart.continueShopping")}
        </Link>
      </div>
    </div>
  );
}

