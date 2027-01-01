import { publicPages } from "@/constants/seo";
import { useState } from "react";
import { imageUrl } from "@/utils/envReader";
import { usePageMeta } from "@/hooks/usePageMeta";
import { useCatalogLabels } from "@/hooks/useCatalogLabels";
import { useSearchParams } from "react-router-dom";
import { useProductListQuery } from "@/api/product/productQuery";
import { useViewportWidth } from "@/hooks/useViewportWidth";
import { X, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/Notice";
import { RequestError } from "@/components/ui/RequestError";
import { Section, Heading, Eyebrow } from "@/components/ui/Section";
import { Hero } from "@/components/ui/Hero";
import { Pagination } from "@/components/ui/Pagination";
import { ProductGrid } from "@/components/shared/ProductCard";
import { FilterGroup } from "@/components/ui/FilterGroup";
import { Loader } from "@/components/ui/Loader";

export const ProductPage = () => {
  const width = useViewportWidth();
  const [params, setParams] = useSearchParams();
  const page = Math.max(1, Number.parseInt(params.get("page") || "1") || 1);
  const category = params.get("category") || "";
  const tags = params.getAll("tags");
  const findProductParams = params.get("q") || undefined;
  const labels = useCatalogLabels();
  const selectedCategory = labels.categoryItems.find((item) => item.name === category);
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
  const filtered = !!category || !!tags.length || !!findProductParams;
  const menu = publicPages["/product"];
  const pageUrl = (value: number) => {
    const next = new URLSearchParams(params);
    if (value === 1) next.delete("page");
    else next.set("page", String(value));
    return next.size ? "/product?" + next.toString() : "/product";
  };
  const emptyPage = page > 1 && query.isSuccess && !products.length;
  usePageMeta({
    title: filtered
      ? (selectedCategory?.name ?? "Menu")
      : page > 1
        ? "Menu – Page " + page + " | Restoqu"
        : menu.title,
    description: menu.description,
    path:
      filtered || emptyPage || query.isError
        ? undefined
        : page > 1
          ? "/product?page=" + page
          : "/product",
    image: imageUrl(selectedCategory?.image_url),
  });

  return (
    <>
      <Hero
        title={selectedCategory?.name ?? "Food & drinks"}
        eyebrow="Our menu"
        src={imageUrl(selectedCategory?.image_url)}
      />
      <Section>
        <div className="grid items-start gap-2 menu:gap-7 menu:grid-cols-[12rem_minmax(0,1fr)]">
          <aside className="space-y-4 menu:sticky menu:top-20 menu:max-h-[80svh] menu:overflow-y-auto">
            <div className="menu:hidden">
              <Button
                variant="outline"
                aria-expanded={mobileFilter}
                onClick={() => setMobileFilter(!mobileFilter)}
              >
                <SlidersHorizontal />
                Filters
              </Button>
            </div>
            <div className={showFilter ? "space-y-5 mb-5" : "hidden"}>
              <RequestError error={labels.error} />
              {labels.loading ? (
                <Loader />
              ) : (
                <>
                  <FilterGroup
                    title="Categories"
                    options={labels.categories}
                    selected={[category]}
                    onChange={(value) => setFilter("category", value)}
                  />
                  <FilterGroup
                    title="Tags"
                    multiple
                    options={labels.tags}
                    selected={tags}
                    onChange={toggleTag}
                  />
                </>
              )}
            </div>
          </aside>
          <div className="min-w-0 space-y-6">
            <Eyebrow>Menu</Eyebrow>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Heading>
                {findProductParams ? "Results for “" + findProductParams + "”" : "Explore our menu"}
              </Heading>
              {findProductParams && (
                <Button variant="plain" onClick={() => setFilter("q", "")}>
                  Clear search
                  <X />
                </Button>
              )}
            </div>
            {query.error ? (
              <RequestError error={query.error} />
            ) : query.isPending ? (
              <Loader />
            ) : products.length ? (
              <ProductGrid items={products} compact />
            ) : (
              <EmptyState>No dishes match your selection.</EmptyState>
            )}
            <Pagination
              page={page}
              total={query.data?.pagination.total_pages ?? 0}
              pageUrl={pageUrl}
              onChange={setPage}
            />
          </div>
        </div>
      </Section>
    </>
  );
};
