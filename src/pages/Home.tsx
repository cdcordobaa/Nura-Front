import { Link } from "react-router-dom";
import { t } from "@/i18n";

export function Home() {
  return (
    <div style={{ padding: "2rem", textAlign: "center" }}>
      <h1>{t("common.appName")}</h1>
      <p>{t("home.welcome")}</p>
      <Link
        to="/products"
        style={{
          display: "inline-block",
          marginTop: "1.5rem",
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

