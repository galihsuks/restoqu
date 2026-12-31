import { useNavigate } from "react-router-dom";
import { useCartQuery, useUpdateCartMutation } from "@/api/cart/cartQuery";
import { useAuthStore } from "@/store/authStore";
import { errorMessage } from "@/api/apiError";

export const useCart = () => {
  const navigate = useNavigate();
  const signedIn = useAuthStore((state) => !!state.session);
  const query = useCartQuery();
  const update = useUpdateCartMutation();
  const cart = query.data ?? [];
  const change = (id: string, delta: number) => {
    if (!signedIn) return navigate("/login");
    if (query.data) update.mutate({ id, delta });
  };
  return {
    cart,
    loading: query.isLoading,
    total: cart.reduce((total, item) => total + item.price * item.qty, 0),
    error: errorMessage(query.error ?? update.error),
    handleAddCart: (id: string) => change(id, 1),
    handleReduceCart: (id: string) => change(id, -1),
    handleDeleteCart: (id: string) => change(id, 0),
  };
};
