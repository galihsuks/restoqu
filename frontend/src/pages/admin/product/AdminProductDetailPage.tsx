import { usePageTitle } from "@/hooks/usePageTitle";
import { useCatalogLabels } from "@/hooks/useCatalogLabels";
import { useParams } from "react-router-dom";
import { useProductDetailQuery } from "@/api/product/productQuery";
import { RequestError } from "@/components/ui/RequestError";
import { Panel, AdminHeading } from "@/components/ui/Section";
import { ProductForm } from "@/pages/admin/product/components/ProductForm";
import { Loader } from "@/components/ui/Loader";

export const AdminProductDetailPage = () => {
  usePageTitle("Admin Product Detail");
  const { product_id } = useParams();
  const query = useProductDetailQuery(product_id);
  const labels = useCatalogLabels();
  if (labels.loading || (product_id && query.isPending)) return <Loader />;
  if (query.error || labels.error) return <RequestError error={query.error ?? labels.error} />;

  return (
    <>
      <AdminHeading
        title={product_id ? "Edit product" : "New product"}
        subtitle="Set the menu details, price and image."
      />
      <Panel>
        <ProductForm key={product_id ?? "new"} product={query.data?.product} labels={labels} />
      </Panel>
    </>
  );
};
