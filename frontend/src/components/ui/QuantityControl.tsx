import { Plus, Minus } from "lucide-react";
import { IconButton } from "@/components/ui/Button";

export const QuantityControl = ({
  quantity,
  onAdd,
  onReduce,
}: {
  quantity: number;
  onAdd: () => void;
  onReduce: () => void;
}) => (
  <div className="inline-flex items-center gap-1 rounded-full bg-light">
    <IconButton label="Decrease quantity" onClick={onReduce}>
      <Minus />
    </IconButton>
    <span className="min-w-6 text-center text-sm font-semibold">{quantity}</span>
    <IconButton label="Increase quantity" onClick={onAdd}>
      <Plus />
    </IconButton>
  </div>
);
