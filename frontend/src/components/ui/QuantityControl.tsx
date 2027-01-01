import { Plus, Minus } from "lucide-react";
import { IconButton } from "@/components/ui/Button";

export const QuantityControl = ({
  quantity,
  stock,
  onAdd,
  onReduce,
}: {
  quantity: number;
  stock: number;
  onAdd: () => void;
  onReduce: () => void;
}) => (
  <div className="inline-flex items-center gap-1 rounded-full bg-light">
    <IconButton label="Decrease quantity" onClick={onReduce}>
      <Minus />
    </IconButton>
    <span className="min-w-6 text-center text-sm font-semibold">{quantity}</span>
    <IconButton
      disabled={quantity >= Math.min(stock, 999)}
      label="Increase quantity"
      onClick={onAdd}
    >
      <Plus />
    </IconButton>
  </div>
);
