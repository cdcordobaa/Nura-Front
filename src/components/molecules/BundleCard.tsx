import { Link } from "react-router-dom";
import type { BundleListItem } from "@/models/bundle";
import { t } from "@/i18n";

interface BundleCardProps {
  bundle: BundleListItem;
}

export function BundleCard({ bundle }: BundleCardProps) {
  return (
    <Link
      to={`/bundles/${bundle.id}`}
      style={{
        display: "block",
        border: "1px solid #ddd",
        borderRadius: "8px",
        padding: "1rem",
        textDecoration: "none",
        color: "inherit",
        transition: "box-shadow 0.2s",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.1)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.boxShadow = "none";
      }}
    >
      {bundle.primaryImageUrl && (
        <img
          src={bundle.primaryImageUrl}
          alt={bundle.name}
          style={{
            width: "100%",
            aspectRatio: "1",
            objectFit: "cover",
            borderRadius: "4px",
            marginBottom: "0.75rem",
          }}
          loading="lazy"
        />
      )}
      <h3 style={{ margin: "0 0 0.5rem 0", fontSize: "1.125rem" }}>
        {bundle.name}
      </h3>
      <div style={{ marginBottom: "0.5rem", fontSize: "1.25rem", fontWeight: "bold" }}>
        {bundle.priceDisplay}
      </div>
      <div
        style={{
          fontSize: "0.875rem",
          color: "#4ecdc4",
        }}
      >
        {t("bundles.package")}
      </div>
    </Link>
  );
}

