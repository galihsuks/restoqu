import { QuantityControl } from "@/components/ui/QuantityControl";
import { Link, useParams } from "react-router-dom";
import { useProductDetailQuery } from "@/api/product/productQuery";
import { useCart } from "@/hooks/useCart";
import { usePageTitle } from "@/hooks/usePageTitle";
import { useViewportWidth } from "@/hooks/useViewportWidth";
import { imageUrl } from "@/utils/envReader";
import { formatCurrency } from "@/utils/currencyFormatter";
import { RequestError } from "@/components/ui/RequestError";
import { Loader } from "@/components/ui/Loader";
import { ProductCard } from "@/components/shared/ProductCard";
import { FaArrowRightLong, FaCheck } from "react-icons/fa6";
import { IoCartOutline } from "react-icons/io5";

export const ProductDetailPage = () => {
  const width = useViewportWidth();
  usePageTitle("Product Detail");
  const { id } = useParams();
  const query = useProductDetailQuery(id);
  const product = query.data?.product;
  const products = query.data?.products ?? [];
  const { cart, loading, error, handleReduceCart, handleAddCart } = useCart();
  const itemCart = cart.find((item) => item.product_id === id);
  const limitingProducts = () => (width <= 500 ? 4 : width <= 700 ? 3 : width <= 850 ? 4 : 5);
  if (query.isPending || loading) return <Loader />;
  if (query.error) return <RequestError error={query.error} />;

  return (
    <>
      {product && (
        <>
          <div className="page-header">
            <div className="content">
              <div>
                <p className="text-white font-bold">Restoqu</p>
                <h1 className="text-white">{product.category?.name}</h1>
              </div>
            </div>
            <img src={imageUrl(product.image_url)} alt="" />
          </div>
          <div className="container mx-auto">
            <div className={`container-detail-product ${width < 700 ? "p-7 gap-5" : "p-10 gap-8"}`}>
              <div className="gambar">
                <img src={imageUrl(product.image_url)} alt="" />
              </div>
              <div className="detail">
                <h1 className="nama mb-1">{product.name}</h1>
                <p className="text-gray-500 mb-2" style={{ fontSize: "12px" }}>
                  Product code : {product._id}
                </p>
                <span
                  className="flex gap-2 mb-5 bg-ungu text-white py-1 px-4 items-center"
                  style={{
                    width: "fit-content",
                    borderRadius: "3em",
                    fontSize: "small",
                  }}
                >
                  <FaCheck />
                  <p style={{ textWrap: "nowrap" }}>In stock</p>
                </span>
                <p className="desc">{product.description}</p>
                <div style={{ flex: 1 }} className="flex items-center"></div>
                <hr className="w-50 mt-5" />
                <h2 className="harga my-3">{formatCurrency(product.price)}</h2>

                {error && <div className="message mb-5">{error}</div>}
                {itemCart ? (
                  <QuantityControl
                    quantity={itemCart.qty}
                    onAdd={() => handleAddCart(product._id)}
                    onReduce={() => handleReduceCart(product._id)}
                  />
                ) : (
                  <button
                    className="btn-outline-coklat"
                    onClick={() => {
                      handleAddCart(product._id);
                    }}
                  >
                    <p>ADD TO CART</p>
                    <IoCartOutline />
                  </button>
                )}
              </div>
            </div>
          </div>
        </>
      )}
      {products.length > 0 && (
        <div className="container mx-auto py-7">
          <div className="sub-section mb-1">
            <div className="icon">
              <img src="/img/restoqu-logo-r-white-little.png" alt="" />
            </div>
            <p>Menu</p>
          </div>
          <h3 className="text-biru">Explore Our Menu</h3>

          <div className="container-product gap-5 my-5">
            {products.map(
              (item, index) =>
                index < limitingProducts() && <ProductCard key={item._id} item={item} />,
            )}
          </div>
          <div className="flex justify-center w-full">
            <Link to={"/product"} className="btn-outline-coklat">
              <p>Lihat produk</p>
              <FaArrowRightLong />
            </Link>
          </div>
        </div>
      )}
    </>
  );
};
