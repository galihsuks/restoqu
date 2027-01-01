import type { Order } from "@/interfaces/order";
import { useState } from "react";
import { formatDate } from "@/utils/dateFormatter";
import { formatCurrency } from "@/utils/currencyFormatter";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Panel } from "@/components/ui/Section";
import { OrderStatusBadge } from "@/components/ui/OrderStatusBadge";
import { OrderDetails } from "@/components/shared/AddressDetails";
import { ArrowRight } from "lucide-react";

export const OrderCard = ({ order }: { order: Order }) => {
  const [expanded, setExpanded] = useState(false);
  const date = formatDate(order.createdAt);
  return (
    <Panel>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs text-muted">
            {date.date} · {date.time}
          </p>
          <h3 className="text-xl font-semibold">{formatCurrency(order.total_payment)}</h3>
          <p className="text-sm text-primary">
            Order #{String(order.order_number).padStart(5, "0")}
          </p>
        </div>
        <OrderStatusBadge order={order} />
      </div>
      {expanded && <OrderDetails address={order.delivery_address} items={order.order_items} />}
      <div className="flex flex-wrap justify-between gap-2">
        <Button variant="plain" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
          {expanded ? "Hide details" : "Show details"}
        </Button>
        <ButtonLink variant="outline" to={"/invoice/" + order._id}>
          Invoice
          <ArrowRight />
        </ButtonLink>
      </div>
    </Panel>
  );
};
