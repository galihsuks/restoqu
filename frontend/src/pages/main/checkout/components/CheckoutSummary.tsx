import { CartSummaryItems } from "@/components/shared/CartSummaryItems";
import type { CartItem } from "@/interfaces/cart";
import { formatCurrency } from "@/utils/currencyFormatter";
import { FaArrowRightLong } from "react-icons/fa6";

export const CheckoutSummary = ({
  cart,
  fee,
  addressId,
  pending,
  submitOrder,
}: {
  cart: CartItem[];
  fee: number | null;
  addressId: string;
  pending: boolean;
  submitOrder: () => void;
}) => {
  const total = cart.reduce((sum, item) => sum + item.qty * item.price, fee ?? 0);

  return (
    <div className={`container-side-checkout`}>
      <CartSummaryItems cart={cart} />
      <table className="mb-4">
        <tbody>
          <tr>
            <td className="font-semibold">Biaya ongkir</td>
            <td className="harga">Rp {fee?.toLocaleString("id-ID") ?? "…"}</td>
          </tr>
          <tr className="text-ungu">
            <td className="font-semibold">Total</td>
            <td className="harga font-semibold">{formatCurrency(total)}</td>
          </tr>
        </tbody>
      </table>
      <button
        disabled={pending || fee === null || !addressId}
        onClick={() => {
          submitOrder();
        }}
        className={`${fee !== null && addressId !== "" ? "btn-coklat" : "text-gray-500"}`}
        style={{
          width: "100%",
          pointerEvents: fee !== null && addressId !== "" ? "all" : "none",
        }}
      >
        <p className="text-center">Bayar</p>
        {fee !== null && addressId !== "" && <FaArrowRightLong />}
      </button>
    </div>
  );
};
