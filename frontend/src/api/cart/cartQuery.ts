import { useQuery, useMutation } from "@tanstack/react-query";
import { cartApi } from "./cartApi";
import { queryKeys } from "../queryKeys";
import { queryClient } from "@/lib/queryClient";
import { useAuthStore } from "@/store/authStore";
import type { CartItem } from "@/interfaces/cart";

export const refreshAvailability = async () => {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: queryKeys.cart }),
    queryClient.invalidateQueries({ queryKey: queryKeys.products }),
  ]);
};

export const useCartQuery = () => {
  const enabled = useAuthStore((state) => !!state.session);
  return useQuery({ queryKey: queryKeys.cart, queryFn: cartApi.index, enabled });
};

export const useUpdateCartMutation = () => {
  const owner = useAuthStore((state) => state.session?.user._id);
  const isCurrent = () => owner && owner === useAuthStore.getState().session?.user._id;
  return useMutation({
    scope: { id: "cart" },
    mutationFn: async (cart: CartItem[]) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.cart });
      if (!isCurrent()) throw new Error("Cart unavailable");
      return cartApi.replace(cart.map(({ product_id, qty }) => ({ product_id, qty })));
    },
    onError: async () => {
      if (isCurrent()) await refreshAvailability();
    },
    onSuccess: async (cart) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.cart });
      if (isCurrent()) queryClient.setQueryData(queryKeys.cart, cart);
    },
  });
};
