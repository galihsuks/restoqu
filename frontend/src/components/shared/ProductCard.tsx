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
        "absolute top-1 right-1 menu:top-2 menu:right-2 flex items-center gap-1 rounded-full px-3 py-1 text-[10px] menu:text-xs font-medium text-surface " +
        (bestSeller ? "bg-primary" : "bg-secondary")
      }
    >
      <Icon aria-hidden="true" className="size-2.5 menu:size-3" />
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
      {item.stock > 0 ? (
        <ProductBadge tags={item.tags} />
      ) : (
        <span className="absolute inset-x-0 bottom-0 bg-dark/80 py-2 text-center text-xs font-medium text-surface">
          Out of stock
        </span>
      )}
    </div>
    <div className="flex">
      <h3 className="text-xs menu:text-sm font-medium group-hover:text-primary">{item.name}</h3>
      <span className="block w-[10px] h-[10px]"></span>
    </div>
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
      "grid grid-cols-2 gap-x-3 gap-y-5 menu:gap-x-4 menu:gap-y-7 menu:grid-cols-3 " +
      (compact ? "" : "lg:grid-cols-5")
    }
  >
    {items.map((item) => (
      <ProductCard key={item._id} item={item} />
    ))}
  </div>
);
