import type { Order } from "@/interfaces/order";
import { OrderDetailModal } from "./components/OrderDetailModal";
import { useState } from "react";
import { useOrderListQuery } from "@/api/order/orderQuery";
import { usePageTitle } from "@/hooks/usePageTitle";
import { formatDate } from "@/utils/dateFormatter";
import { formatCurrency } from "@/utils/currencyFormatter";
import { generateColorStatus } from "@/constants/orderStatus";
import { RequestError } from "@/components/ui/RequestError";
import { OrderPagination } from "@/components/ui/OrderPagination";

export const AdminOrderPage = () => {
  usePageTitle("Admin Order");
  const [page, setPage] = useState(1);
  const query = useOrderListQuery(page);
  const pagination = query.data?.pagination;
  const orders = query.data?.data ?? [];
  const [message, setMessage] = useState("");
  const [orderSelected, setOrderSelected] = useState<Order | null>(null);

  return (
    <>
      <OrderDetailModal
        orderSelected={orderSelected}
        onClose={() => setOrderSelected(null)}
        onSuccess={(message) => {
          setMessage(message);
          setOrderSelected(null);
        }}
      />
      <div className="flex justify-between gap-3 items-center">
        <div>
          <h1 className="text-biru">Our Orders</h1>
          <p className="text-gray-500">Order management</p>
        </div>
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
          }}
        >
          <RequestError error={query.error} />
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
                    <th>Customer</th>
                    <th style={{ textAlign: "center" }}>Tanggal</th>
                    <th
                      style={{
                        textWrap: "nowrap",
                        textAlign: "center",
                      }}
                    >
                      Order Number
                    </th>
                    <th
                      style={{
                        textWrap: "nowrap",
                        textAlign: "center",
                      }}
                    >
                      Total payment
                    </th>
                    <th style={{ textAlign: "center" }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((o, ind_o) => (
                    <tr
                      onClick={() => {
                        setOrderSelected(o);
                      }}
                      key={o._id}
                      style={{ cursor: "pointer" }}
                    >
                      <td>{ind_o + 1}</td>
                      <td>
                        <div>
                          <p className="font-semibold">{o.user.full_name}</p>
                          <p
                            className="text-gray-500"
                            style={{
                              fontSize: "12px",
                            }}
                          >
                            {o.user.email}
                          </p>
                        </div>
                      </td>
                      <td align="center" style={{ textWrap: "nowrap" }}>
                        {formatDate(o.createdAt).date}
                      </td>
                      <td align="center">#{`0000${o.order_number}`.slice(-5)}</td>
                      <td align="center" style={{ textWrap: "nowrap" }}>
                        {formatCurrency(o.total_payment)}
                      </td>
                      <td align="center">
                        <div
                          style={{
                            textWrap: "nowrap",
                            fontSize: "12px",
                            fontWeight: 500,
                            width: "fit-content",
                            borderRadius: "3em",
                          }}
                          className={` py-1 px-3 ${generateColorStatus(o.status)}`}
                        >
                          {o.status === "waiting_payment" && o.payment_submitted_at
                            ? "Payment submitted"
                            : o.status.replace("_", " ")}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {pagination && <OrderPagination pagination={pagination} setPage={setPage} />}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
