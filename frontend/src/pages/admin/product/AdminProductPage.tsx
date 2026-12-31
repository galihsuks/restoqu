import { useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import { useProductListQuery, useDeleteProductMutation } from "@/api/product/productQuery";
import { usePageTitle } from "@/hooks/usePageTitle";
import { imageUrl } from "@/utils/envReader";
import { formatCurrency } from "@/utils/currencyFormatter";
import { RequestError } from "@/components/ui/RequestError";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { Pagination } from "@/components/ui/Pagination";
import { FaPlus } from "react-icons/fa6";
import { FiEdit3 } from "react-icons/fi";
import { RiDeleteBin2Line } from "react-icons/ri";
import { IoMdOpen } from "react-icons/io";

export const AdminProductPage = () => {
  usePageTitle("Admin Product");
  const [params, setParams] = useSearchParams();
  const page = Math.max(1, Number.parseInt(params.get("page") || "1") || 1);
  const setPage = (page: number) =>
    setParams({ ...Object.fromEntries(params), page: String(page) });
  const query = useProductListQuery({
    page,
    page_size: 10,
    keywords: params.get("q") || undefined,
  });
  const products = query.data?.data ?? [];
  const location = useLocation();
  const [message, setMessage] = useState<string>(location.state?.message ?? "");
  const [alert, setAlert] = useState({ message: "", show: false, productId: "" });
  const remove = useDeleteProductMutation();
  const handleDelete = () => {
    if (remove.isPending) return;
    remove.mutate(alert.productId, {
      onSuccess: (message) => {
        setAlert({ ...alert, show: false });
        setMessage(message);
        if (products.length === 1 && page > 1) setPage(page - 1);
      },
      onError: () => setAlert({ ...alert, show: false }),
    });
  };

  return (
    <>
      {alert && (
        <ConfirmDialog
          message={alert.message}
          show={alert.show}
          cancel={() => {
            setAlert({ ...alert, show: false });
          }}
          action={() => {
            handleDelete();
          }}
        />
      )}
      <div className="flex justify-between gap-3 items-center">
        <div>
          <h1 className="text-biru">Our Products</h1>
          <p className="text-gray-500">Product management</p>
        </div>
        <Link to={"/admin/product/add"} className="btn-coklat">
          <p>Add</p>
          <FaPlus />
        </Link>
      </div>
      <hr className="my-4" />
      <div style={{ flex: 1, position: "relative" }}>
        <div
          style={{
            position: "absolute",
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            // overflowY: "scroll",
          }}
        >
          <RequestError error={query.error ?? remove.error} />
          {message && (
            <div className="bg-green-100 text-sm text-green-700 py-3 px-5 rounded-lg mb-3">
              {message}
            </div>
          )}
          <div className="mb-3" style={{ flex: 1, position: "relative" }}>
            <div
              style={{
                position: "absolute",
                width: "100%",
                height: "100%",
                display: "flex",
                flexDirection: "column",
                overflowY: "scroll",
              }}
            >
              <table className="table-admin">
                <thead>
                  <tr>
                    <th>No</th>
                    <th>Image</th>
                    <th>Name / ID</th>
                    <th>Price</th>
                    <th>Category</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((p, index) => (
                    <tr key={p._id}>
                      <td>{index + 1 + (page - 1) * 10}</td>
                      <td>
                        <img src={imageUrl(p.image_url)} alt="" />
                      </td>
                      <td>
                        <div>
                          <p className="font-semibold">{p.name}</p>
                          <p
                            style={{
                              fontSize: "10px",
                              opacity: 0.5,
                            }}
                          >
                            {p.description}
                          </p>
                        </div>
                      </td>
                      <td style={{ textWrap: "nowrap" }}>{formatCurrency(p.price)}</td>
                      <td>{p.category?.name}</td>
                      <td>
                        <div className="flex">
                          <Link className="btn" to={`/product/${p._id}`}>
                            <IoMdOpen />
                          </Link>
                          <Link className="btn" to={`/admin/product/edit/${p._id}`}>
                            <FiEdit3 />
                          </Link>
                          <button
                            className="btn"
                            onClick={() => {
                              setAlert({
                                message: `Produk ${p.name} akan dihapus?`,
                                show: true,
                                productId: p._id,
                              });
                            }}
                          >
                            <RiDeleteBin2Line />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <div className="flex justify-center">
            <Pagination
              page={page}
              total={query.data?.pagination.total_pages ?? 0}
              onChange={setPage}
            />
          </div>
        </div>
      </div>
    </>
  );
};
