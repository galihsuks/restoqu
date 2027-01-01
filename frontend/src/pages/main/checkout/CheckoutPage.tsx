import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { usePageMeta } from "@/hooks/usePageMeta";
import { useNavigate, Navigate } from "react-router-dom";
import { useAuthStore } from "@/store/authStore";
import { AddressBook } from "@/components/shared/AddressBook";
import { useCart } from "@/hooks/useCart";
import { useDeliveryFeeQuery, useCheckoutMutation } from "@/api/order/orderQuery";
import { useAddressesQuery } from "@/api/address/addressQuery";
import { Button } from "@/components/ui/Button";
import { RequestError } from "@/components/ui/RequestError";
import { Section, Heading, Panel, Split } from "@/components/ui/Section";
import { Hero } from "@/components/ui/Hero";
import { CartSummary } from "@/components/shared/CartSummaryItems";
import { Loader } from "@/components/ui/Loader";

export const CheckoutPage = () => {
  usePageMeta({ title: "Checkout" });
  const user = useAuthStore((state) => state.session?.user);
  const navigate = useNavigate();
  const { cart, loading, saving, exceedsStock, error: cartError } = useCart();
  const fee = useDeliveryFeeQuery();
  const list = useAddressesQuery();
  const addresses = list.data ?? [];

  const checkout = useCheckoutMutation();
  const [editingAddress, setEditingAddress] = useState(false);
  const [selected, setSelected] = useState("");
  const submitOrder = () => {
    if (
      editingAddress ||
      saving ||
      cartError ||
      !selected ||
      fee.data === undefined ||
      checkout.isPending
    )
      return;
    checkout.mutate(selected, { onSuccess: () => navigate("/order") });
  };
  const error = cartError ?? fee.error ?? checkout.error;
  if (loading) return <Loader />;
  if (exceedsStock) return <Navigate to="/cart" replace />;
  if (!cartError && !saving && !cart.length && !checkout.isPending && !checkout.isSuccess)
    return <Navigate to="/product" replace />;

  return (
    <>
      <Hero title="Checkout" image="cart" />
      <Section>
        <Split>
          <Panel>
            <Heading>Contact details</Heading>
            <p className="text-sm menu:text-md">
              {user?.full_name}
              <br />
              <span className="text-xs menu:text-sm text-muted">{user?.email}</span>
            </p>
            <Heading>Delivery address</Heading>
            <RequestError error={error} />
            <AddressBook
              onEditingChange={setEditingAddress}
              selected={selected}
              onSelect={setSelected}
            />
          </Panel>
          <CartSummary cart={cart} fee={fee.data ?? null}>
            <Button
              full
              disabled={
                editingAddress ||
                !addresses.some((item) => item._id === selected) ||
                checkout.isPending ||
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
