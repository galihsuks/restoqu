import { useCatalogLabels } from "@/hooks/useCatalogLabels";
import { ProductForm } from "./components/ProductForm";
import { useParams } from "react-router-dom";
import { useProductDetailQuery } from "@/api/product/productQuery";
import { usePageTitle } from "@/hooks/usePageTitle";
import { RequestError } from "@/components/ui/RequestError";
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
      <div className="flex justify-between gap-3 items-center">
        <div>
          <h3 className="text-biru">Add New Product</h3>
          <p className="text-gray-500">Complete this form</p>
        </div>
      </div>
      <hr className="my-4" />
      <div style={{ flex: 1, position: "relative" }}>
        <div
          style={{
            position: "absolute",
            width: "100%",
            height: "100%",
            overflowY: "auto",
          }}
        >
          <ProductForm labels={labels} key={product_id ?? "new"} product={query.data?.product} />
        </div>
      </div>
    </>
  );
};
