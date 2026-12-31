import { Loader } from "@/components/ui/Loader";
import { QuantityControl } from "@/components/ui/QuantityControl";
import { CartSummaryItems } from "@/components/shared/CartSummaryItems";
import { Link } from "react-router-dom";
import { useCart } from "@/hooks/useCart";
import { usePageTitle } from "@/hooks/usePageTitle";
import { useViewportWidth } from "@/hooks/useViewportWidth";
import { imageUrl } from "@/utils/envReader";
import { formatCurrency } from "@/utils/currencyFormatter";
import { RequestError } from "@/components/ui/RequestError";
import { FaArrowRightLong } from "react-icons/fa6";
import { RiDeleteBin5Line } from "react-icons/ri";

export const CartPage = () => {
  const width = useViewportWidth();
  usePageTitle("Cart");
  const { cart, loading, error, total, handleAddCart, handleReduceCart, handleDeleteCart } =
    useCart();
  if (loading) return <Loader />;

  return (
    <>
      <div className="page-header">
        <div className="content">
          <div>
            <p className="text-white font-bold">Restoqu</p>
            {width < 700 ? (
              <h1 className="text-white">
                Your Cart
                <br />
                Items
              </h1>
            ) : (
              <h1 className="text-white">Your Cart Items</h1>
            )}
          </div>
        </div>
        <img
          src={
            "https://images.unsplash.com/photo-1639390150902-8f1b3916e14b?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
          }
          alt=""
        />
      </div>
      <div className="container mx-auto konten">
        <RequestError error={error} />
        <div className={`container-cart ${width < 700 ? "p-7 gap-5" : "p-10 gap-8"}`}>
          {cart.length > 0 ? (
            <div
              className={`flex flex-col gap-2 ${width < 700 ? "pe-5" : "pe-8"}`}
              style={{
                flex: 1,
                borderRight: "1px solid var(--biru)",
              }}
            >
              {cart.map((c) => (
                <div key={c.product_id} className="item">
                  <Link to={`/product/${c.product_id}`} className="flex gap-4">
                    <img src={imageUrl(c.image_url)} alt="" />
                    <div className="flex flex-col justify-center">
                      <p className="category text-gray-400">{c.product_category}</p>
                      <p className="name">{c.name}</p>
                      <p className="harga">
                        {formatCurrency(c.price)} x {c.qty}
                      </p>
                    </div>
                  </Link>
                  <div className="flex flex-col">
                    <div style={{ flex: 1 }} className="flex flex-col items-end justify-center">
                      <p style={{ fontSize: "12px" }} className="text-gray-400">
                        Total
                      </p>
                      <p style={{ fontWeight: 600 }} className="text-biru">
                        {formatCurrency(c.price * c.qty)}
                      </p>
                    </div>
                    <div className="flex gap-5 items-center">
                      <QuantityControl
                        quantity={c.qty}
                        onAdd={() => handleAddCart(c.product_id)}
                        onReduce={() => handleReduceCart(c.product_id)}
                      />
                      <div
                        style={{
                          width: "1px",
                          height: "20px",
                        }}
                        className="bg-biru"
                      ></div>
                      <button
                        className="btn-hapus"
                        onClick={() => {
                          handleDeleteCart(c.product_id);
                        }}
                      >
                        <RiDeleteBin5Line />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div
              style={{
                flex: 1,
                borderRight: "1px solid var(--biru)",
              }}
              className={`flex flex-col justify-center items-center ${
                width < 700 ? "pe-5" : "pe-8"
              }`}
            >
              <p className="mb-2">Enter your favorite item</p>
              <Link to={"/product"} className="btn-outline-coklat">
                <p>Lihat produk</p>
                <FaArrowRightLong />
              </Link>
            </div>
          )}
          <div className={`container-side-checkout`}>
            <CartSummaryItems cart={cart} />
            <table className="mb-4">
              <tbody>
                <tr>
                  <td className="font-semibold">Total</td>
                  <td className="harga">{formatCurrency(total)}</td>
                </tr>
              </tbody>
            </table>
            <Link
              to={"/checkout"}
              className={`${cart.length > 0 ? "btn-coklat" : "text-gray-500"}`}
              style={{
                width: "100%",
                pointerEvents: cart.length > 0 ? "all" : "none",
              }}
            >
              <p className="text-center">Checkout</p>
              {cart.length > 0 && <FaArrowRightLong />}
            </Link>
          </div>
        </div>
      </div>
    </>
  );
};
