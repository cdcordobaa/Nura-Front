import { Link } from "react-router-dom";
import type { ProductListItem } from "@/models/product";
import { t } from "@/i18n";

interface ProductCardProps {
  product: ProductListItem;
}

export function ProductCard({ product }: ProductCardProps) {
  return (
    <Link
      to={`/products/${product.id}`}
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
      {product.primaryImageUrl && (
        <img
          src={product.primaryImageUrl}
          alt={product.name}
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
        {product.name}
      </h3>
      <div style={{ marginBottom: "0.5rem", fontSize: "1.25rem", fontWeight: "bold" }}>
        {product.priceDisplay}
      </div>
      <div
        style={{
          fontSize: "0.875rem",
          color: product.availability === "in_stock" ? "#3c3" : "#c33",
        }}
      >
        {product.availability === "in_stock"
          ? t("catalog.inStock")
          : t("catalog.outOfStock")}
      </div>
    </Link>
  );
}

