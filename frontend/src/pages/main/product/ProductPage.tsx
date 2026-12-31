import { useCatalogLabels } from "@/hooks/useCatalogLabels";
import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useProductListQuery } from "@/api/product/productQuery";
import { usePageTitle } from "@/hooks/usePageTitle";
import { useViewportWidth } from "@/hooks/useViewportWidth";
import { RequestError } from "@/components/ui/RequestError";
import { Loader } from "@/components/ui/Loader";
import { ProductCard } from "@/components/shared/ProductCard";
import { Pagination } from "@/components/ui/Pagination";
import { FaCheck, FaFilter } from "react-icons/fa6";
import { GoDotFill } from "react-icons/go";

export const ProductPage = () => {
  const width = useViewportWidth();
  usePageTitle("Product");
  const [params, setParams] = useSearchParams();
  const page = Math.max(1, Number.parseInt(params.get("page") || "1") || 1);
  const category = params.get("category") || "";
  const tags = params.getAll("tags");
  const findProductParams = params.get("q") || undefined;
  const labels = useCatalogLabels();
  const [mobileFilter, setMobileFilter] = useState(false);
  const showFilter = width >= 700 || mobileFilter;
  const setFilter = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    next.delete("page");
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next);
  };
  const setPage = (page: number) => setFilter("page", String(page));
  const toggleTag = (tag: string, checked: boolean) => {
    const next = new URLSearchParams(params);
    next.delete("page");
    if (checked) next.append("tags", tag);
    else next.delete("tags", tag);
    setParams(next);
  };
  const query = useProductListQuery({
    page,
    page_size: width < 700 ? 8 : 9,
    keywords: findProductParams,
    category: category || undefined,
    tags: tags.length ? tags : undefined,
  });
  const products = query.data?.data ?? [];

  return (
    <>
      <div className="page-header">
        <div className="content">
          <div>
            <p className="text-white font-bold">Our</p>
            {width > 700 ? (
              <h1 className="text-white">Food & Beverage</h1>
            ) : (
              <h1 className="text-white">
                Food
                <br />
                Beverage
              </h1>
            )}
          </div>
        </div>
        <img
          src="https://images.unsplash.com/photo-1598373182133-52452f7691ef?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
          alt=""
        />
      </div>
      <div className="container mx-auto py-7">
        <div className={`flex ${width > 700 ? "gap-5" : ""}`}>
          <div className={`sidebar pe-5 ${showFilter ? "show" : ""}`}>
            <div
              className="btn-filter mb-2"
              onClick={() => {
                if (width < 700) setMobileFilter((prev) => !prev);
              }}
            >
              <FaFilter />
              <p>Filter</p>
            </div>
            <div className="item">
              <p>CATEGORIES</p>
            </div>
            <div className="expand">
              <RequestError error={labels.error} />
              {!labels.loading && !labels.error && !labels.categories.length && (
                <p className="text-sm text-gray-500">Belum ada kategori.</p>
              )}
              {["", ...labels.categories].map((c) => (
                <label key={c} className={`item-expand ${category === c ? "checked" : ""}`}>
                  <input
                    type="radio"
                    checked={category === c}
                    name="category"
                    value={c}
                    onChange={() => setFilter("category", c)}
                  />
                  <span></span>
                  <p>{c || "All"}</p>
                </label>
              ))}
            </div>
            <div className="item">
              <p>TAGS</p>
            </div>
            <div className="expand">
              {!labels.loading && !labels.error && !labels.tags.length && (
                <p className="text-sm text-gray-500">Belum ada tag.</p>
              )}
              {labels.tags.map((t) => (
                <label key={t} className={`item-expand ${tags.includes(t) ? "checked" : ""}`}>
                  <input
                    type="checkbox"
                    checked={tags.includes(t)}
                    value={t}
                    onChange={(e) => toggleTag(t, e.target.checked)}
                  />

                  {tags.includes(t) ? <FaCheck /> : <GoDotFill />}
                  <p>{t}</p>
                </label>
              ))}
            </div>
          </div>
          <div style={{ flex: 1 }} className="flex flex-col">
            <div className="flex justify-between gap-3 items-center">
              <div>
                <div className="sub-section mb-1">
                  <div className="icon">
                    <img src="img/restoqu-logo-r-white-little.png" alt="" />
                  </div>
                  <p>Menu</p>
                </div>
                <h3 className="text-biru">
                  {findProductParams ? `Anda mencari ${findProductParams}` : "Explore Our Menu"}
                </h3>
              </div>
              {width > 700 && findProductParams && (
                <button
                  onClick={() => {
                    setFilter("q", "");
                  }}
                  type="button"
                  className="btn-coklat"
                >
                  Hapus pencarian
                </button>
              )}
            </div>
            {width <= 700 && findProductParams && (
              <button
                type="button"
                onClick={() => {
                  setFilter("q", "");
                }}
                className="btn-coklat mt-2"
              >
                Hapus pencarian
              </button>
            )}

            {query.error ? (
              <RequestError error={query.error} />
            ) : query.isPending ? (
              <Loader />
            ) : products.length > 0 ? (
              <>
                <div
                  className={`container-product sempit gap-5 my-5 ${
                    showFilter ? "show-filter" : ""
                  }`}
                >
                  {products.map((item) => (
                    <ProductCard key={item._id} item={item} />
                  ))}
                </div>
                <div className="flex justify-center w-full mt-6">
                  <Pagination
                    page={page}
                    total={query.data?.pagination.total_pages ?? 0}
                    onChange={setPage}
                  />
                </div>
              </>
            ) : (
              <div style={{ flex: 1 }} className="flex justify-center items-center">
                <p className="text-center text-gray-500">
                  <i>Tidak ada menu</i>
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};
