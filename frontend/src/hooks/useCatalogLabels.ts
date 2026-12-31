import { useCatalogQuery } from "@/api/catalog/catalogQuery";

export const useCatalogLabels = () => {
  const categories = useCatalogQuery("categories");
  const tags = useCatalogQuery("tags");
  return {
    categoryItems: categories.data ?? [],
    categories: categories.data?.map((item) => item.name) ?? [],
    tags: tags.data?.map((item) => item.name) ?? [],
    loading: categories.isPending || tags.isPending,
    error: categories.error ?? tags.error,
  };
};
