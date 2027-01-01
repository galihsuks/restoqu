import { CatalogImage } from "@/components/ui/CatalogImage";
import { imageUrl } from "@/utils/envReader";
import { usePageTitle } from "@/hooks/usePageTitle";
import { formatCurrency } from "@/utils/currencyFormatter";
import { useParams } from "react-router-dom";
import { useProductDetailQuery } from "@/api/product/productQuery";
import { useCart } from "@/hooks/useCart";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { RequestError } from "@/components/ui/RequestError";
import { Section, Heading } from "@/components/ui/Section";
import { Hero } from "@/components/ui/Hero";
import { QuantityControl } from "@/components/ui/QuantityControl";
import { ProductGrid } from "@/components/shared/ProductCard";
import { Loader } from "@/components/ui/Loader";
import { ArrowRight, ShoppingCart } from "lucide-react";

export const ProductDetailPage = () => {
  usePageTitle("Product Detail");
  const { id } = useParams();
  const query = useProductDetailQuery(id);
  const product = query.data?.product;
  const products = query.data?.products ?? [];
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
              <div className="space-y-4">
                <Heading>{product.name}</Heading>
                {product.code && (
                  <p className="break-all text-xs text-muted">Product code: {product.code}</p>
                )}
                <Notice tone="success">In stock</Notice>
                <p className="text-muted">{product.description}</p>
                <p className="text-2xl font-semibold text-primary">
                  {formatCurrency(product.price)}
                </p>
                <RequestError error={error} />
                {itemCart ? (
                  <QuantityControl
                    quantity={itemCart.qty}
                    onAdd={() => handleAddCart(product._id)}
                    onReduce={() => handleReduceCart(product._id)}
                  />
                ) : (
                  <Button onClick={() => handleAddProduct(product)}>
                    <ShoppingCart />
                    Add to cart
                  </Button>
                )}
              </div>
            </div>
            {products.length > 0 && (
              <>
                <Heading>You may also like</Heading>
                <ProductGrid items={products.slice(0, 5)} />
                <ButtonLink to="/product" variant="outline">
                  View menu
                  <ArrowRight />
                </ButtonLink>
              </>
            )}
          </Section>
        </>
      )}
    </>
  );
};
