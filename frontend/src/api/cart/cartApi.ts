import { api } from "../axios";
import type { CartInput, CartItem } from "@/interfaces/cart";
import type { ApiResponse } from "@/interfaces/api";

export const cartApi = {
  index: async () => (await api.get<ApiResponse<CartItem[]>>("/cart")).data.data,
  replace: async (items: CartInput[]) =>
    (await api.put<ApiResponse<CartItem[]>>("/cart", { items })).data.data,
};
