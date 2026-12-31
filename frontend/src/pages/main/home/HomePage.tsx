import { useCatalogLabels } from "@/hooks/useCatalogLabels";
import { Link } from "react-router-dom";
import { useProductListQuery } from "@/api/product/productQuery";
import { usePageTitle } from "@/hooks/usePageTitle";
import { RequestError } from "@/components/ui/RequestError";
import { ProductCard } from "@/components/shared/ProductCard";
import { FaArrowRightLong } from "react-icons/fa6";

import { imageUrl } from "@/utils/envReader";

export const HomePage = () => {
  usePageTitle("Home");
  const labels = useCatalogLabels();
  const favorite = labels.tags.find((name) => name.toLowerCase() === "favorit");
  const query = useProductListQuery(favorite ? { tags: [favorite] } : {});
  const products = query.data?.data ?? [];
  return (
    <>
      <div className="home-header">
        <div className="content">
          <div className="mt-5 container">
            <p className="text-white">Restoqu</p>
            <h1 className="text-white mb-3">
              Berbagai rasa
              <br />
              berpadu menjadi satu
            </h1>
            <div style={{ borderLeft: "1px solid white" }} className="ps-5 mb-4">
              <p className="text-white" style={{ maxWidth: "300px" }}>
                Bercengkrama bersama keluarga ditemani dengan nuansa elegan dan modern bersama kami
              </p>
            </div>
            <Link to={"/product"} className="btn-putih">
              <p>Lihat produk</p>
              <FaArrowRightLong />
            </Link>
          </div>
        </div>
        <img
          src="https://images.unsplash.com/photo-1598373182133-52452f7691ef?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
          alt=""
        />
      </div>
      <div className="container mx-auto py-7">
        <div className="sub-section mb-1">
          <div className="icon">
            <img src="img/restoqu-logo-r-white-little.png" alt="" />
          </div>
          <p>Categories</p>
        </div>
        <h3 className="text-biru">Browse by Category</h3>

        <RequestError error={labels.error} />
        {!labels.loading && !labels.error && !labels.categories.length && (
          <p className="my-5 text-gray-500">Belum ada kategori.</p>
        )}
        <div className="container-category my-5">
          <div className="sub-container gap-2">
            {labels.categoryItems.map(({ _id, name, image_url }) => (
              <Link
                key={_id}
                className="item"
                to={"/product?category=" + encodeURIComponent(name)}
                style={{
                  backgroundColor: "var(--biru)",
                  backgroundImage: image_url
                    ? "url(" + JSON.stringify(imageUrl(image_url)) + ")"
                    : undefined,
                }}
              >
                <p>{name}</p>
              </Link>
            ))}
          </div>
        </div>
      </div>

      <div className="container mx-auto">
        <hr />
      </div>

      <div className="container mx-auto py-7">
        <div className="sub-section mb-1">
          <div className="icon">
            <img src="img/restoqu-logo-r-white-little.png" alt="" />
          </div>
          <p>Menu</p>
        </div>
        <h3 className="text-biru">Explore Our Menu</h3>

        <div className="container-product gap-5 my-5">
          <RequestError error={query.error} />
          {products.map((item, index) => index < 5 && <ProductCard key={item._id} item={item} />)}
        </div>
        <div className="flex justify-center w-full">
          <Link to={"/product"} className="btn-outline-coklat">
            <p>Lihat produk</p>
            <FaArrowRightLong />
          </Link>
        </div>
      </div>
    </>
  );
};
