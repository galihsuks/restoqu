export interface Label {
  name: string;
}
export interface Product extends Label {
  _id: string;
  code?: string;
  description?: string;
  stock: number;
  price: number;
  image_url?: string;
  category?: Label | null;
  tags: Label[];
}
export interface ProductDetail {
  product: Product;
  products: Product[];
}
export interface ProductListQuery {
  page?: number;
  page_size?: number;
  keywords?: string;
  category?: string;
  tags?: string[];
}
