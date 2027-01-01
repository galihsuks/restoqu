import type { Order } from "@/interfaces/order";
import { formatCurrency } from "@/utils/currencyFormatter";
import { type CartItem } from "@/interfaces/cart";
import { Heading, Panel } from "@/components/ui/Section";

export const LineItems = ({ items }: { items: Order["order_items"] }) => (
  <ul className="space-y-2 menu:space-y-3 text-[11px] menu:text-xs menu:text-sm">
    {items.map((item, index) => (
      <li key={index} className="flex justify-between gap-3">
        <span className="break-words">
          {item.name} × {item.qty}
        </span>
        <span className="shrink-0 tabular-nums">{formatCurrency(item.price * item.qty)}</span>
      </li>
    ))}
  </ul>
);
export const CartSummary = ({
  cart,
  fee,
  children,
}: {
  cart: CartItem[];
  fee?: number | null;
  children: React.ReactNode;
}) => {
  const total = cart.reduce((sum, item) => sum + item.qty * item.price, fee ?? 0);
  return (
    <Panel>
      <Heading>Summary</Heading>
      <LineItems items={cart} />
      {fee !== undefined && (
        <p className="flex justify-between gap-2 text-xs menu:text-sm text-muted">
          Delivery fee<span>{fee === null ? "…" : formatCurrency(fee)}</span>
        </p>
      )}
      <p className="flex justify-between gap-2 border-t border-line pt-4 font-semibold text-primary">
        Total<span>{fee === null ? "…" : formatCurrency(total)}</span>
      </p>
      {children}
    </Panel>
  );
};
