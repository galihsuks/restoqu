import type { Product } from "@/interfaces/product";

const badges = ["Best Seller", "Favorite"];

export const isFeaturedTag = (name: string) =>
  badges.some((badge) => badge.toLowerCase() === name.trim().toLowerCase());

export const getProductBadge = (tags: Product["tags"]) =>
  badges.find((badge) => tags.some((tag) => tag.name.trim().toLowerCase() === badge.toLowerCase()));
