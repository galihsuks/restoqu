import { useQuery, useMutation } from "@tanstack/react-query";
import { cartApi } from "./cartApi";
import { queryKeys } from "../queryKeys";
import { queryClient } from "@/lib/queryClient";
import { useAuthStore } from "@/store/authStore";
import type { CartItem } from "@/interfaces/cart";

export const useCartQuery = () => {
  const enabled = useAuthStore((state) => !!state.session);
  return useQuery({ queryKey: queryKeys.cart, queryFn: cartApi.index, enabled });
};

export const useUpdateCartMutation = () => {
  const owner = useAuthStore((state) => state.session?.user._id);
  const isCurrent = () => owner && owner === useAuthStore.getState().session?.user._id;
  return useMutation({
    scope: { id: "cart" },
    mutationFn: async ({ id, delta }: { id: string; delta: number }) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.cart });
      const cart = queryClient.getQueryData<CartItem[]>(queryKeys.cart);
      if (!cart || !isCurrent()) throw new Error("Cart unavailable");
      const items = cart.map(({ product_id, qty }) => ({ product_id, qty }));
      const item = items.find((item) => item.product_id === id);
      if (item) item.qty = delta === 0 ? 0 : item.qty + delta;
      else if (delta > 0) items.push({ product_id: id, qty: delta });
      return cartApi.replace(items.filter((item) => item.qty > 0));
    },
    onSuccess: (cart) => {
      if (isCurrent()) queryClient.setQueryData(queryKeys.cart, cart);
    },
  });
};
