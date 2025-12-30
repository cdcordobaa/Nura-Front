import { useParams } from "react-router-dom";
import { BundleDetailFeature } from "@/components/features/bundles/BundleDetailFeature";

export function BundleDetail() {
  const { id } = useParams<{ id: string }>();
  return <BundleDetailFeature bundleId={id} />;
}

