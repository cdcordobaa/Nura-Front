import { useParams } from "react-router-dom";
import { ProductDetailFeature } from "@/components/features/catalog/ProductDetailFeature";

export function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  return <ProductDetailFeature productId={id} />;
}

