import { useState } from "react";
import { usePageTitle } from "@/hooks/usePageTitle";
import { useOrderListQuery } from "@/api/order/orderQuery";
import { EmptyState } from "@/components/ui/Notice";
import { RequestError } from "@/components/ui/RequestError";
import { Pagination } from "@/components/ui/Pagination";
import { AccountShell } from "@/components/ui/AccountShell";
import { OrderCard } from "@/pages/main/order/components/OrderCard";
import { Loader } from "@/components/ui/Loader";

export const OrderPage = () => {
  usePageTitle("Order");
  const [page, setPage] = useState(1);
  const query = useOrderListQuery(page);
  const pagination = query.data?.pagination;
  const orders = query.data?.data ?? [];

  return (
    <AccountShell title="My orders">
      <RequestError error={query.error} />
      {query.isPending ? (
        <Loader />
      ) : (
        !query.error && !orders.length && <EmptyState>No orders yet.</EmptyState>
      )}
      {orders.map((order) => (
        <OrderCard key={order._id} order={order} />
      ))}
      <Pagination page={page} total={pagination?.total_pages ?? 0} onChange={setPage} />
    </AccountShell>
  );
};
