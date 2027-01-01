import { useState } from "react";
import { Pencil, Trash2, Plus, ArrowRight } from "lucide-react";
import { usePageTitle } from "@/hooks/usePageTitle";
import { useNavigate, Navigate } from "react-router-dom";
import { useAuthStore } from "@/store/authStore";
import { type Address } from "@/interfaces/address";
import { useCart } from "@/hooks/useCart";
import { useDeliveryFeeQuery, useCheckoutMutation } from "@/api/order/orderQuery";
import { useAddressesQuery, useDeleteAddressMutation } from "@/api/address/addressQuery";
import { Button, IconButton } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/Notice";
import { RequestError } from "@/components/ui/RequestError";
import { Section, Heading, Panel, Split } from "@/components/ui/Section";
import { Hero } from "@/components/ui/Hero";
import { CartSummary } from "@/components/shared/CartSummaryItems";
import { AddressForm } from "@/pages/main/checkout/components/AddressForm";
import { Loader } from "@/components/ui/Loader";

export const CheckoutPage = () => {
  usePageTitle("Checkout");
  const user = useAuthStore((state) => state.session?.user);
  const navigate = useNavigate();
  const { cart, loading, saving, error: cartError } = useCart();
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
    if (saving || cartError || !selected || fee.data === undefined || checkout.isPending) return;
    checkout.mutate(selected, { onSuccess: () => navigate("/order") });
  };
  const error = cartError ?? fee.error ?? list.error ?? remove.error ?? checkout.error;
  if (loading) return <Loader />;
  if (!cartError && !saving && !cart.length && !checkout.isPending && !checkout.isSuccess)
    return <Navigate to="/product" replace />;

  return (
    <>
      <Hero title="Checkout" image="cart" />
      <Section>
        <Split>
          <Panel>
            <Heading>Contact details</Heading>
            <p>
              {user?.full_name}
              <br />
              <span className="text-sm text-muted">{user?.email}</span>
            </p>
            <Heading>Delivery address</Heading>
            <RequestError error={error} />
            {formActive ? (
              <AddressForm
                address={editing}
                onClose={() => {
                  setEditing(undefined);
                  setFormActive(false);
                }}
              />
            ) : (
              <>
                {list.isPending ? (
                  <Loader />
                ) : (
                  !addresses.length && <EmptyState>Add an address for delivery.</EmptyState>
                )}
                {addresses.map((address) => (
                  <div
                    key={address._id}
                    className="flex flex-wrap items-center gap-2 rounded-xl border border-line p-3 has-checked:border-primary has-checked:bg-light"
                  >
                    <label className="flex min-w-40 flex-1 cursor-pointer items-center gap-3 text-sm">
                      <input
                        className="accent-primary"
                        type="radio"
                        name="address"
                        checked={selected === address._id}
                        onChange={() => setSelected(address._id)}
                      />
                      {address.nama}
                    </label>
                    <IconButton
                      label="Edit address"
                      onClick={() => {
                        setEditing(address);
                        setFormActive(true);
                      }}
                    >
                      <Pencil />
                    </IconButton>
                    <IconButton
                      danger
                      disabled={remove.isPending}
                      label="Delete address"
                      onClick={() => handleDeleteAddress(address._id)}
                    >
                      <Trash2 />
                    </IconButton>
                  </div>
                ))}
                <Button variant="outline" onClick={() => setFormActive(true)}>
                  <Plus />
                  Add address
                </Button>
              </>
            )}
          </Panel>
          <CartSummary cart={cart} fee={fee.data ?? null}>
            <Button
              full
              disabled={
                formActive ||
                !addresses.some((item) => item._id === selected) ||
                checkout.isPending ||
                remove.isPending ||
                saving ||
                !!cartError ||
                !cart.length ||
                fee.data === undefined
              }
              onClick={submitOrder}
            >
              Place order
              <ArrowRight />
            </Button>
          </CartSummary>
        </Split>
      </Section>
    </>
  );
};
