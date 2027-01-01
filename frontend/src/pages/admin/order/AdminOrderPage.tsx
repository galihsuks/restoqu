import type { Order } from "@/interfaces/order";
import { useState } from "react";
import { usePageMeta } from "@/hooks/usePageMeta";
import { useOrderListQuery } from "@/api/order/orderQuery";
import { formatDate } from "@/utils/dateFormatter";
import { formatCurrency } from "@/utils/currencyFormatter";
import { Notice, EmptyState } from "@/components/ui/Notice";
import { RequestError } from "@/components/ui/RequestError";
import { AdminHeading } from "@/components/ui/Section";
import { AdminTable } from "@/components/ui/AdminTable";
import { Pagination } from "@/components/ui/Pagination";
import { OrderStatusBadge } from "@/components/ui/OrderStatusBadge";
import { OrderDetailModal } from "@/pages/admin/order/components/OrderDetailModal";
import { Loader } from "@/components/ui/Loader";

export const AdminOrderPage = () => {
  usePageMeta({ title: "Admin Order" });
  const [page, setPage] = useState(1);
  const query = useOrderListQuery(page);
  const pagination = query.data?.pagination;
  const orders = query.data?.data ?? [];
  const [message, setMessage] = useState("");
  const [orderSelected, setOrderSelected] = useState<Order | null>(null);

  return (
    <>
      <AdminHeading title="Orders" subtitle="Review payments and update delivery status." />
      <OrderDetailModal
        key={orderSelected?._id}
        orderSelected={orderSelected}
        onClose={() => setOrderSelected(null)}
        onSuccess={(value) => {
          setMessage(value);
          setOrderSelected(null);
        }}
      />
      <RequestError error={query.error} />
      <Notice tone="success">{message}</Notice>
      {query.isPending ? (
        <Loader />
      ) : orders.length ? (
        <AdminTable columns={["Order", "Customer", "Date", "Total", "Status"]}>
          {orders.map((order) => (
            <tr key={order._id} onClick={() => setOrderSelected(order)} className="cursor-pointer">
              <td>
                <button className="cursor-pointer text-primary underline">
                  #{String(order.order_number).padStart(5, "0")}
                </button>
              </td>
              <td>
                {order.user.full_name}
                <p className="text-xs text-muted">{order.user.email}</p>
              </td>
              <td>{formatDate(order.createdAt).date}</td>
              <td>{formatCurrency(order.total_payment)}</td>
              <td>
                <OrderStatusBadge order={order} />
              </td>
            </tr>
          ))}
        </AdminTable>
      ) : (
        !query.error && <EmptyState>No orders yet.</EmptyState>
      )}
      <Pagination page={page} total={pagination?.total_pages ?? 0} onChange={setPage} />
    </>
  );
};
