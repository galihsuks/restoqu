import { useState } from "react";
import { usePageMeta } from "@/hooks/usePageMeta";
import { useOrderListQuery } from "@/api/order/orderQuery";
import { ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/Notice";
import { RequestError } from "@/components/ui/RequestError";
import { Pagination } from "@/components/ui/Pagination";
import { AccountShell } from "@/components/ui/AccountShell";
import { OrderCard } from "@/pages/main/order/components/OrderCard";
import { Loader } from "@/components/ui/Loader";

export const OrderPage = () => {
  usePageMeta({ title: "My orders" });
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
        !query.error &&
        !orders.length && (
          <EmptyState>
            <p className="mb-4">No orders yet.</p>
            <ButtonLink to="/product">Explore the menu</ButtonLink>
          </EmptyState>
        )
      )}
      {orders.map((order) => (
        <OrderCard key={order._id} order={order} />
      ))}
      <Pagination page={page} total={pagination?.total_pages ?? 0} onChange={setPage} />
    </AccountShell>
  );
};
