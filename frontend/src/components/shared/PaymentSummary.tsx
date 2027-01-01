import type { Order } from "@/interfaces/order";
import { formatCurrency } from "@/utils/currencyFormatter";

export const PaymentSummary = ({
  items,
  fee,
  subtotal,
  total,
  totalLabel = "Total",
}: {
  items: Order["order_items"];
  fee?: number | null;
  subtotal?: number;
  total: number;
  totalLabel?: string;
}) => {
  const itemTotal = subtotal ?? items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const deliveryFee = fee ?? total - itemTotal;
  return (
    <dl className="space-y-2 border-t border-line pt-4 text-xs text-muted tabular-nums menu:text-sm">
      <div className="flex justify-between gap-3">
        <dt>Subtotal</dt>
        <dd>{formatCurrency(itemTotal)}</dd>
      </div>
      <div className="flex justify-between gap-3">
        <dt>Delivery fee</dt>
        <dd>{formatCurrency(deliveryFee)}</dd>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-base font-semibold text-primary menu:text-lg">
        <dt>{totalLabel}</dt>
        <dd>{formatCurrency(total)}</dd>
      </div>
    </dl>
  );
};
