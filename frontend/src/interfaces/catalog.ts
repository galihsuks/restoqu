export type CatalogKind = "categories" | "tags";
export interface CatalogItem {
  _id: string;
  image_url?: string;
  name: string;
}
export interface CatalogLabels {
  categories: string[];
  tags: string[];
}

export interface CatalogInput {
  id?: string;
  name: string;
  image?: File | string;
}
