import { CatalogImage } from "@/components/ui/CatalogImage";
import { imageUrl } from "@/utils/envReader";
import { usePageMeta } from "@/hooks/usePageMeta";
import { formatCurrency } from "@/utils/currencyFormatter";
import { useParams } from "react-router-dom";
import { useProductDetailQuery } from "@/api/product/productQuery";
import { useCart } from "@/hooks/useCart";
import { Button, ButtonLink } from "@/components/ui/Button";
import { RequestError } from "@/components/ui/RequestError";
import { Section, Heading, Eyebrow } from "@/components/ui/Section";
import { Hero } from "@/components/ui/Hero";
import { QuantityControl } from "@/components/ui/QuantityControl";
import { ProductGrid } from "@/components/shared/ProductCard";
import { Loader } from "@/components/ui/Loader";
import { ArrowRight, ShoppingCart } from "lucide-react";

export const ProductDetailPage = () => {
  const { id } = useParams();
  const query = useProductDetailQuery(id);
  const product = query.data?.product;
  const products = query.data?.products ?? [];
  usePageMeta({
    title: product
      ? product.name + " | Restoqu"
      : query.isError
        ? "Product unavailable"
        : "Product details | Restoqu",
    description:
      product?.description?.trim().slice(0, 160) ||
      "View menu details, price and availability on Restoqu.",
    path: id && !query.isError ? "/product/" + encodeURIComponent(id) : undefined,
    image: imageUrl(product?.image_url),
  });
  const { cart, loading, error, handleReduceCart, handleAddCart, handleAddProduct } = useCart();
  const itemCart = cart.find((item) => item.product_id === id);
  if (query.isPending || loading) return <Loader />;
  if (query.error)
    return (
      <>
        <Hero title="Menu" />
        <Section>
          <RequestError error={query.error} />
          <ButtonLink to="/product">Back to menu</ButtonLink>
        </Section>
      </>
    );

  return (
    <>
      {product && (
        <>
          <Hero title={product.category?.name ?? "Menu"} src={imageUrl(product.image_url)} />
          <Section>
            <div className="grid items-center gap-8 menu:grid-cols-2">
              <CatalogImage
                className="aspect-square w-full rounded-3xl"
                name={product.name}
                file={product.image_url}
              />
              <div className="min-w-0 space-y-4 menu:space-y-5">
                <div className="space-y-0.5 menu:space-y-1">
                  <Heading>{product.name}</Heading>
                  {product.code && <p className="text-xs text-muted">{product.code}</p>}
                </div>
                {product.tags.length > 0 && (
                  <ul aria-label="Product tags" className="flex flex-wrap gap-1 menu:gap-2">
                    {product.tags.map((tag) => (
                      <li
                        key={tag.name}
                        className="max-w-full rounded-full bg-primary/10 px-3 py-1 text-[11px] menu:text-xs font-medium wrap-anywhere text-primary"
                      >
                        {tag.name}
                      </li>
                    ))}
                  </ul>
                )}
                {product.description && (
                  <p className="text-muted text-xs menu:text-sm">{product.description}</p>
                )}
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line pt-5">
                  <p className="text-xl menu:text-2xl font-semibold text-primary">
                    {formatCurrency(product.price)}
                  </p>
                  <p
                    className={
                      "inline-flex items-center gap-1.5 text-xs menu:text-sm font-medium tabular-nums " +
                      (product.stock > 0 ? "text-success" : "text-danger")
                    }
                  >
                    <span aria-hidden="true" className="size-2 rounded-full bg-current" />
                    {product.stock > 0 ? product.stock + " available" : "Out of stock"}
                  </p>
                </div>
                <RequestError error={error} />
                {itemCart ? (
                  <QuantityControl
                    quantity={itemCart.qty}
                    stock={product.stock}
                    onAdd={() => handleAddCart(product._id)}
                    onReduce={() => handleReduceCart(product._id)}
                  />
                ) : (
                  <Button disabled={!product.stock} onClick={() => handleAddProduct(product)}>
                    <ShoppingCart />
                    Add to cart
                  </Button>
                )}
              </div>
            </div>
            {products.length > 0 && (
              <div className="mt-10 space-y-6">
                <Eyebrow>Menu</Eyebrow>
                <Heading>You may also like</Heading>
                <ProductGrid items={products.slice(0, 5)} />
                <ButtonLink to="/product" variant="outline">
                  View menu
                  <ArrowRight />
                </ButtonLink>
              </div>
            )}
          </Section>
        </>
      )}
    </>
  );
};
