export interface CartInput {
  product_id: string;
  qty: number;
}
export interface CartItem extends CartInput {
  name: string;
  price: number;
  image_url?: string;
  product_category?: string;
}
