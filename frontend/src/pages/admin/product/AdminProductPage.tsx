import { useState } from "react";
import { Pencil, Trash2, Plus, ExternalLink } from "lucide-react";
import { usePageMeta } from "@/hooks/usePageMeta";
import { formatCurrency } from "@/utils/currencyFormatter";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import { useProductListQuery, useDeleteProductMutation } from "@/api/product/productQuery";
import { Input } from "@/components/ui/Field";
import { Button, ButtonLink, IconButton } from "@/components/ui/Button";
import { Notice, EmptyState } from "@/components/ui/Notice";
import { RequestError } from "@/components/ui/RequestError";
import { AdminHeading } from "@/components/ui/Section";
import { AdminTable } from "@/components/ui/AdminTable";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { Pagination } from "@/components/ui/Pagination";
import { Thumbnail } from "@/components/ui/Thumbnail";
import { Loader } from "@/components/ui/Loader";

export const AdminProductPage = () => {
  usePageMeta({ title: "Admin Product" });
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
      <AdminHeading title="Products" subtitle="Manage your menu and prices.">
        <ButtonLink to="/admin/product/add">
          <Plus />
          Add product
        </ButtonLink>
      </AdminHeading>
      <form
        className="mb-4 flex max-w-md gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          const q = String(new FormData(event.currentTarget).get("q") ?? "").trim();
          setParams(q ? { q } : {});
        }}
      >
        <Input
          key={params.get("q")}
          type="search"
          name="q"
          maxLength={100}
          aria-label="Search by name or code"
          placeholder="Search by name or code"
          defaultValue={params.get("q") ?? ""}
        />
        <Button type="submit">Search</Button>
      </form>
      <ConfirmDialog
        danger
        busy={remove.isPending}
        message={alert.message}
        show={alert.show}
        cancel={() => setAlert({ ...alert, show: false })}
        action={handleDelete}
      />
      <RequestError error={query.error ?? remove.error} />
      <Notice tone="success">{message}</Notice>
      {query.isPending ? (
        <Loader />
      ) : products.length ? (
        <AdminTable
          columns={["No.", "Image", "Code", "Name", "Price", "Stock", "Category", "Actions"]}
        >
          {products.map((item, index) => (
            <tr key={item._id}>
              <td>{index + 1 + (page - 1) * 10}</td>
              <td>
                <Thumbnail file={item.image_url} name={item.name} />
              </td>
              <td className="whitespace-nowrap">{item.code ?? "—"}</td>
              <td>
                <p className="font-medium">{item.name}</p>
                <p className="max-w-xs truncate text-xs text-muted">{item.description}</p>
              </td>
              <td className="whitespace-nowrap">{formatCurrency(item.price)}</td>
              <td className={item.stock ? "" : "font-medium text-danger"}>{item.stock}</td>
              <td>{item.category?.name ?? ""}</td>
              <td>
                <div className="flex items-center gap-1">
                  <Link
                    className="p-2 text-primary"
                    aria-label={"View " + item.name}
                    to={"/product/" + item._id}
                  >
                    <ExternalLink size={16} />
                  </Link>
                  <Link
                    className="p-2 text-primary"
                    aria-label={"Edit " + item.name}
                    to={"/admin/product/edit/" + item._id}
                  >
                    <Pencil size={16} />
                  </Link>
                  <IconButton
                    label={"Delete " + item.name}
                    danger
                    onClick={() =>
                      setAlert({
                        message: "Delete “" + item.name + "”?",
                        show: true,
                        productId: item._id,
                      })
                    }
                  >
                    <Trash2 />
                  </IconButton>
                </div>
              </td>
            </tr>
          ))}
        </AdminTable>
      ) : (
        !query.error && <EmptyState>No products found.</EmptyState>
      )}
      <Pagination page={page} total={query.data?.pagination.total_pages ?? 0} onChange={setPage} />
    </>
  );
};
