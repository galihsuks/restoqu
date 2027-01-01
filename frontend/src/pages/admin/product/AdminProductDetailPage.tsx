import { usePageMeta } from "@/hooks/usePageMeta";
import { useCatalogLabels } from "@/hooks/useCatalogLabels";
import { useParams } from "react-router-dom";
import { useProductDetailQuery, useProductCodeQuery } from "@/api/product/productQuery";
import { RequestError } from "@/components/ui/RequestError";
import { Panel, AdminHeading } from "@/components/ui/Section";
import { ProductForm } from "@/pages/admin/product/components/ProductForm";
import { Loader } from "@/components/ui/Loader";

export const AdminProductDetailPage = () => {
  usePageMeta({ title: "Admin Product Detail" });
  const { product_id } = useParams();
  const query = useProductDetailQuery(product_id);
  const labels = useCatalogLabels();
  const product = query.data?.product;
  const needsCode = !product_id || (!!product && !product.code);
  const generated = useProductCodeQuery(needsCode);
  if (labels.loading || (needsCode && generated.isPending) || (product_id && query.isPending))
    return <Loader />;
  const error = query.error ?? labels.error ?? (needsCode ? generated.error : null);
  if (error) return <RequestError error={error} />;

  return (
    <>
      <AdminHeading
        title={product_id ? "Edit product" : "New product"}
        subtitle="Set the menu details, price and image."
      />
      <Panel>
        <ProductForm
          key={product_id ?? "new"}
          product={product}
          initialCode={product?.code || generated.data || ""}
          labels={labels}
        />
      </Panel>
    </>
  );
};
