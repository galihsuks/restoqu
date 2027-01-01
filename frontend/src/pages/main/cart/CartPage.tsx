import { CatalogImage } from "@/components/ui/CatalogImage";

import { Trash2, ArrowRight } from "lucide-react";
import { usePageMeta } from "@/hooks/usePageMeta";
import { formatCurrency } from "@/utils/currencyFormatter";
import { Link } from "react-router-dom";
import { useCart } from "@/hooks/useCart";
import { Button, ButtonLink, IconButton } from "@/components/ui/Button";
import { EmptyState, Notice } from "@/components/ui/Notice";
import { RequestError } from "@/components/ui/RequestError";
import { Section, Split } from "@/components/ui/Section";
import { Hero } from "@/components/ui/Hero";
import { QuantityControl } from "@/components/ui/QuantityControl";
import { CartSummary } from "@/components/shared/CartSummaryItems";
import { Loader } from "@/components/ui/Loader";

export const CartPage = () => {
  usePageMeta({ title: "Cart" });
  const {
    cart,
    loading,
    error,
    exceedsStock,
    adjustStock,
    handleAddCart,
    handleReduceCart,
    handleDeleteCart,
  } = useCart();
  if (loading) return <Loader />;

  return (
    <>
      <Hero title="Your cart" image="cart" />
      <Section>
        <RequestError error={error} />
        {!cart.length ? (
          <EmptyState>
            <p className="mb-4">Your cart is empty.</p>
            <ButtonLink to="/product">View menu</ButtonLink>
          </EmptyState>
        ) : (
          <Split>
            <ul className="divide-y divide-line">
              {cart.map((item) => (
                <li
                  key={item.product_id}
                  className="flex flex-wrap items-center justify-between gap-4 py-5"
                >
                  <Link className="flex items-center gap-4" to={"/product/" + item.product_id}>
                    <CatalogImage
                      lazy
                      file={item.image_url}
                      name={item.name}
                      className="size-20 rounded-xl"
                    />
                    <div>
                      <p className="text-xs text-muted">{item.product_category ?? ""}</p>
                      <p className="font-medium">{item.name}</p>
                      {item.qty > item.stock && (
                        <p className="text-sm text-danger">
                          {item.stock ? "Only " + item.stock + " available" : "Out of stock"}
                        </p>
                      )}
                      <p className="text-sm text-primary">
                        {formatCurrency(item.price)} × {item.qty}
                      </p>
                    </div>
                  </Link>
                  <div className="flex items-center gap-2">
                    <QuantityControl
                      quantity={item.qty}
                      stock={item.stock}
                      onAdd={() => handleAddCart(item.product_id)}
                      onReduce={() => handleReduceCart(item.product_id)}
                    />
                    <IconButton
                      danger
                      label={"Remove " + item.name}
                      onClick={() => handleDeleteCart(item.product_id)}
                    >
                      <Trash2 />
                    </IconButton>
                  </div>
                </li>
              ))}
            </ul>
            <CartSummary cart={cart}>
              {exceedsStock ? (
                <div className="space-y-3">
                  <Notice tone="warning">
                    Adjust quantities and remove sold-out items to save your cart.
                  </Notice>
                  <Button full onClick={adjustStock}>
                    Adjust to available stock
                  </Button>
                </div>
              ) : (
                <ButtonLink full to="/checkout">
                  Checkout
                  <ArrowRight />
                </ButtonLink>
              )}
            </CartSummary>
          </Split>
        )}
      </Section>
    </>
  );
};
