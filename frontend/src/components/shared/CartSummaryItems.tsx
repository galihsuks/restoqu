import type { CartItem } from "@/interfaces/cart";
import { formatCurrency } from "@/utils/currencyFormatter";
export const CartSummaryItems = ({ cart }: { cart: CartItem[] }) => (
  <>
    <h3 className="text-biru mb-3" style={{ fontFamily: '"Poppins", sans-serif' }}>
      SUMMARY
    </h3>
    <div
      className="py-2 mb-2"
      style={{
        borderBlock: "1px solid gray",
        width: "100%",
      }}
    >
      {cart.length > 0 ? (
        <table>
          <tbody>
            {cart.map((c) => (
              <tr key={c.product_id}>
                <td>
                  {c.name} ({c.qty})
                </td>
                <td className="harga">{formatCurrency(c.price * c.qty)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p className="text-gray-500" style={{ fontSize: "12px" }}>
          Belum ada item
        </p>
      )}
    </div>
  </>
);
