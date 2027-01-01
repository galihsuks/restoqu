import { CatalogImage } from "@/components/ui/CatalogImage";
import type { Product } from "@/interfaces/product";

import { formatCurrency } from "@/utils/currencyFormatter";
import { getProductBadge } from "@/utils/productBadge";
import { Heart, Trophy } from "lucide-react";
import { Link } from "react-router-dom";

const ProductBadge = ({ tags }: { tags: Product["tags"] }) => {
  const badge = getProductBadge(tags);
  if (!badge) return null;

  const bestSeller = badge === "Best Seller";
  const Icon = bestSeller ? Trophy : Heart;
  return (
    <span
      className={
        "absolute top-2 right-2 flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium text-surface " +
        (bestSeller ? "bg-primary" : "bg-secondary")
      }
    >
      <Icon aria-hidden="true" className="size-3" />
      {badge}
    </span>
  );
};

export const ProductCard = ({ item }: { item: Product }) => (
  <Link to={"/product/" + item._id} className="group min-w-0">
    <div className="relative mb-2 menu:mb-3 aspect-square overflow-hidden rounded-2xl bg-light">
      <CatalogImage
        lazy
        file={item.image_url}
        name={item.name}
        className="size-full transition-transform duration-300 group-hover:scale-105"
      />
      <ProductBadge tags={item.tags} />
    </div>
    <h3 className="text-xs menu:text-sm font-medium break-words group-hover:text-primary">
      {item.name}
    </h3>
    <p className="menu:mt-1 text-sm text-primary">{formatCurrency(item.price)}</p>
  </Link>
);
export const ProductGrid = ({
  items,
  compact = false,
}: {
  items: Product[];
  compact?: boolean;
}) => (
  <div
    className={
      "grid grid-cols-2 gap-x-4 gap-y-7 menu:grid-cols-3 " + (compact ? "" : "lg:grid-cols-5")
    }
  >
    {items.map((item) => (
      <ProductCard key={item._id} item={item} />
    ))}
  </div>
);
