import { AddressForm } from "./components/AddressForm";
import { CheckoutSummary } from "./components/CheckoutSummary";
import type { Address } from "@/interfaces/address";
import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useCartQuery } from "@/api/cart/cartQuery";
import { useDeliveryFeeQuery, useCheckoutMutation } from "@/api/order/orderQuery";
import { useAddressesQuery, useDeleteAddressMutation } from "@/api/address/addressQuery";
import { useAuthStore } from "@/store/authStore";
import { usePageTitle } from "@/hooks/usePageTitle";
import { useViewportWidth } from "@/hooks/useViewportWidth";
import { RequestError } from "@/components/ui/RequestError";
import { Loader } from "@/components/ui/Loader";
import { FaPlus } from "react-icons/fa6";
import { RiDeleteBin5Line } from "react-icons/ri";
import { MdOutlineEditLocation } from "react-icons/md";

export const CheckoutPage = () => {
  const width = useViewportWidth();
  usePageTitle("Checkout");
  const user = useAuthStore((state) => state.session?.user);
  const navigate = useNavigate();
  const cart = useCartQuery();
  const fee = useDeliveryFeeQuery();
  const list = useAddressesQuery();
  const addresses = list.data ?? [];
  const remove = useDeleteAddressMutation();
  const checkout = useCheckoutMutation();
  const [editing, setEditing] = useState<Address>();
  const [formActive, setFormActive] = useState(false);
  const [selected, setSelected] = useState("");
  const handleDeleteAddress = (id: string) =>
    remove.mutate(id, {
      onSuccess: () => setSelected((current) => (current === id ? "" : current)),
    });
  const submitOrder = () => {
    if (!selected || fee.data === undefined || checkout.isPending) return;
    checkout.mutate(selected, { onSuccess: () => navigate("/order") });
  };
  const error = cart.error ?? fee.error ?? list.error ?? remove.error ?? checkout.error;
  if (cart.isPending) return <Loader />;
  if (cart.data?.length === 0 && !checkout.isPending && !checkout.isSuccess)
    return <Navigate to="/product" replace />;

  return (
    <>
      <div className="page-header">
        <div className="content">
          <div>
            <p className="text-white font-bold">Restoqu</p>
            {width < 700 ? (
              <h1 className="text-white">
                Complete
                <br />
                your order!
              </h1>
            ) : (
              <h1 className="text-white">Complete your order!</h1>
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
        <div className={`container-checkout ${width < 700 ? "p-7 gap-5" : "p-10 gap-8"}`}>
          <div
            style={{
              flex: 1,
              borderRight: "1px solid var(--biru)",
            }}
            className={`${width < 700 ? "pe-5" : "pe-8"}`}
          >
            <h5 className={`font-semibold text-biru`}>Informasi Pengirim</h5>
            <p className="text-gray-500 mb-3" style={{ fontSize: "12px" }}>
              Informasi pengirim merupakan akun Anda
            </p>
            <table style={{ fontSize: "13px" }} className="mb-3">
              <tbody>
                <tr>
                  <td className="pe-5 py-1 text-gray-500">Nama</td>
                  <td className="py-1 text-biru">
                    : <b>{user?.full_name}</b>
                  </td>
                </tr>
                <tr>
                  <td className="pe-5 pb-1 text-gray-500">Email</td>
                  <td className="pb-1 text-biru">
                    : <b>{user?.email}</b>
                  </td>
                </tr>
              </tbody>
            </table>
            <hr className="mb-5" />
            <h5 className="font-semibold text-biru">Alamat Pengiriman</h5>
            <p className="text-gray-500 mb-3" style={{ fontSize: "12px" }}>
              Pilih alamat yang dituju
            </p>
            <div className={`container-form-address ${formActive ? "" : "show"}`}>
              <div className="container-address gap-2">
                <RequestError error={error} />
                {addresses.map((a) => (
                  <label key={a._id} className={`item ${a._id === selected ? "checked" : ""}`}>
                    <input
                      name="radio-alamat"
                      checked={selected === a._id}
                      type="radio"
                      value={a._id}
                      onChange={(e) => {
                        setSelected(e.target.value);
                      }}
                    />
                    <div className="flex gap-4" style={{ flex: 1 }}>
                      <span></span>
                      <p>{a.nama}</p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        className="btn-icon-aja"
                        onClick={() => {
                          setEditing(a);
                          setFormActive(true);
                        }}
                      >
                        <MdOutlineEditLocation />
                      </button>
                      <button
                        className="btn-icon-aja"
                        onClick={() => {
                          handleDeleteAddress(a._id);
                        }}
                      >
                        <RiDeleteBin5Line />
                      </button>
                    </div>
                  </label>
                ))}
              </div>
              <button className="btn-teks-aja mt-3" onClick={() => setFormActive(true)}>
                <p>Tambah alamat</p>
                <FaPlus />
              </button>
            </div>
            <div className={`container-form-address ${formActive ? "show" : ""}`}>
              {formActive && (
                <AddressForm
                  address={editing}
                  onClose={() => {
                    setEditing(undefined);
                    setFormActive(false);
                  }}
                />
              )}
            </div>
          </div>
          <CheckoutSummary
            cart={cart.data ?? []}
            fee={fee.data ?? null}
            addressId={selected}
            pending={checkout.isPending || remove.isPending || !cart.data?.length}
            submitOrder={submitOrder}
          />
        </div>
      </div>
    </>
  );
};
