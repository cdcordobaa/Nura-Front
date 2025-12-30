import { Link } from "react-router-dom";
import { useCartStore } from "@/stores/useCartStore";
import { t } from "@/i18n";

export function Home() {
  const itemCount = useCartStore((state) => state.getItemCount());

  return (
    <div style={{ padding: "2rem", textAlign: "center" }}>
      <div style={{ textAlign: "right", marginBottom: "1rem" }}>
        <Link
          to="/cart"
          style={{
            padding: "0.5rem 1rem",
            backgroundColor: "#4ecdc4",
            color: "#fff",
            textDecoration: "none",
            borderRadius: "4px",
          }}
        >
          {t("cart.title")} {itemCount > 0 && `(${itemCount})`}
        </Link>
      </div>
      <h1>{t("common.appName")}</h1>
      <p>{t("home.welcome")}</p>
      <div style={{ display: "flex", gap: "1rem", justifyContent: "center", marginTop: "1.5rem" }}>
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
        <Link
          to="/bundles"
          style={{
            display: "inline-block",
            padding: "0.75rem 1.5rem",
            backgroundColor: "#4ecdc4",
            color: "#fff",
            textDecoration: "none",
            borderRadius: "4px",
          }}
        >
          {t("bundles.title")}
        </Link>
      </div>
    </div>
  );
}

