import { useParams } from "react-router-dom";
import { PublicCartFeature } from "@/components/features/cart/PublicCartFeature";

export function PublicCart() {
  const { shortId } = useParams<{ shortId: string }>();
  return <PublicCartFeature shortId={shortId} />;
}

