import type { Order } from "@/interfaces/order";
import { statusNames } from "@/constants/orderStatus";

const colors = {
  waiting_payment: "bg-warning/10 text-warning",
  processing: "bg-info/10 text-info",
  in_delivery: "bg-secondary/10 text-secondary",
  delivered: "bg-success/10 text-success",
};
export const OrderStatusBadge = ({
  order,
}: {
  order: Pick<Order, "status" | "payment_submitted_at">;
}) => (
  <span
    className={
      "inline-flex rounded-full px-3 py-1 text-[10px] menu:text-xs font-medium " +
      colors[order.status]
    }
  >
    {order.status === "waiting_payment" && order.payment_submitted_at
      ? "Payment submitted"
      : statusNames[order.status]}
  </span>
);
