import { FaMinus, FaPlus } from "react-icons/fa6";
interface Props {
  quantity: number;
  onAdd: () => void;
  onReduce: () => void;
}
export const QuantityControl = ({ quantity, onAdd, onReduce }: Props) => (
  <div className="quantity">
    <button type="button" className="btn" aria-label="Kurangi jumlah" onClick={onReduce}>
      <FaMinus />
    </button>
    <span className="number">{quantity}</span>
    <button type="button" className="btn" aria-label="Tambah jumlah" onClick={onAdd}>
      <FaPlus />
    </button>
  </div>
);
