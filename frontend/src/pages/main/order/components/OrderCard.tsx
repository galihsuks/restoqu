import type { Order } from "@/interfaces/order";
import { useState } from "react";
import { formatDate } from "@/utils/dateFormatter";
import { formatCurrency } from "@/utils/currencyFormatter";
import { ButtonLink } from "@/components/ui/Button";
import { Panel } from "@/components/ui/Section";
import { OrderStatusBadge } from "@/components/ui/OrderStatusBadge";
import { OrderDetails } from "@/components/shared/AddressDetails";
import { ArrowRight, ChevronDown } from "lucide-react";

export const OrderCard = ({ order }: { order: Order }) => {
  const [expanded, setExpanded] = useState(false);
  const date = formatDate(order.createdAt);
  const count = order.order_items.reduce((total, item) => total + item.qty, 0);
  return (
    <Panel>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-0.5 menu:space-y-1">
          <h3 className="text-sm menu:text-base font-semibold text-secondary">
            Order #{String(order.order_number).padStart(5, "0")}
          </h3>
          <p className="text-[11px] menu:text-xs text-muted">
            {date.date} · {date.time}
          </p>
        </div>
        <OrderStatusBadge order={order} />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4">
        <p className="text-xs menu:text-sm text-muted">
          {count} {count === 1 ? "item" : "items"}
        </p>
        <p className="text-base menu:text-lg font-semibold text-primary">
          {formatCurrency(order.total_payment)}
        </p>
      </div>
      {expanded && <OrderDetails address={order.delivery_address} items={order.order_items} />}
      <div className="flex flex-wrap justify-between gap-2">
        <button
          type="button"
          className="inline-flex cursor-pointer items-center gap-1 text-[11px] menu:text-xs font-medium text-primary menu:text-sm"
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
        >
          <ChevronDown
            className={
              "size-3.5 menu:size-4 transition-transform " + (expanded ? "rotate-180" : "")
            }
          />
          {expanded ? "Hide details" : "Show details"}
        </button>
        <ButtonLink variant="outline" to={"/invoice/" + order._id}>
          Invoice
          <ArrowRight />
        </ButtonLink>
      </div>
    </Panel>
  );
};
