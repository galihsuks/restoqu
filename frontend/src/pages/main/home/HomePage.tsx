import { publicPages } from "@/constants/seo";
import { CatalogImage } from "@/components/ui/CatalogImage";
import { usePageMeta } from "@/hooks/usePageMeta";
import { Link } from "react-router-dom";
import { useCatalogLabels } from "@/hooks/useCatalogLabels";
import { useProductListQuery } from "@/api/product/productQuery";
import { ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/Notice";
import { RequestError } from "@/components/ui/RequestError";
import { Section, Heading, Eyebrow } from "@/components/ui/Section";
import { Hero } from "@/components/ui/Hero";
import { ProductGrid } from "@/components/shared/ProductCard";
import { Loader } from "@/components/ui/Loader";
import { isFeaturedTag } from "@/utils/productBadge";
import { ArrowRight, ArrowUpRight } from "lucide-react";

export const HomePage = () => {
  usePageMeta({ ...publicPages["/"], path: "/" });
  const labels = useCatalogLabels();
  const featured = labels.tags.filter(isFeaturedTag);
  const query = useProductListQuery(featured.length ? { tags: featured } : {});
  const products = query.data?.data ?? [];

  return (
    <>
      <Hero title="A table for every taste">
        <p className="text-xs md:text-sm max-w-sm border-l-2 border-accent pl-4">
          Share a meal with the people you love, from the first bite to the last spoonful.
        </p>
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <ButtonLink to="/product" variant="light">
            Explore the menu
            <ArrowRight />
          </ButtonLink>
          <ButtonLink to="/about" variant="lightOutline">
            About this project
            <ArrowUpRight />
          </ButtonLink>
        </div>
      </Hero>
      <Section>
        <Eyebrow>Categories</Eyebrow>
        <Heading>Browse by category</Heading>
        <RequestError error={labels.error} />
        {labels.loading ? (
          <Loader />
        ) : !labels.error && !labels.categories.length ? (
          <EmptyState>No categories yet.</EmptyState>
        ) : (
          <div className="flex snap-x gap-3 overflow-x-auto scrollbar-hide pb-2">
            {labels.categoryItems.map((item) => (
              <Link
                key={item._id}
                to={"/product?category=" + encodeURIComponent(item.name)}
                className="group relative isolate flex min-w-53 flex-1 snap-start items-center overflow-hidden rounded-2xl bg-secondary px-7 py-6 font-medium text-surface"
              >
                {item.image_url && (
                  <CatalogImage
                    file={item.image_url}
                    name={item.name}
                    className="absolute inset-0 -z-20 size-full transition-transform group-hover:scale-105"
                  />
                )}
                <span className="absolute inset-0 -z-10 bg-dark/50" />
                {item.name}
              </Link>
            ))}
          </div>
        )}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-7">
          <div>
            <Eyebrow>Menu</Eyebrow>
            <Heading>{featured.length ? "Featured menu" : "Explore the menu"}</Heading>
          </div>
          <ButtonLink to="/product" variant="outline">
            Full menu
            <ArrowRight />
          </ButtonLink>
        </div>
        <RequestError error={query.error} />
        {query.isPending ? <Loader /> : <ProductGrid items={products.slice(0, 5)} />}
      </Section>
    </>
  );
};
