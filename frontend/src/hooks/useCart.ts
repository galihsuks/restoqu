import { createContext, useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCartQuery, useUpdateCartMutation } from "@/api/cart/cartQuery";
import { useAuthStore } from "@/store/authStore";
import { useLoginState } from "@/hooks/useLoginState";
import type { CartItem } from "@/interfaces/cart";
import type { Product } from "@/interfaces/product";

const debounceMs = 350;

export const useCartState = () => {
  const signedIn = useAuthStore((state) => !!state.session);
  const loginState = useLoginState();
  const navigate = useNavigate();
  const query = useCartQuery();
  const [draft, setDraft] = useState<CartItem[]>();
  const { mutate, error, isPending } = useUpdateCartMutation();
  const cart = draft ?? query.data ?? [];
  const exceedsStock = cart.some((item) => item.qty > item.stock);

  useEffect(() => {
    // The API replaces the whole cart. Wait until all unavailable lines are corrected.
    if (!draft || isPending || exceedsStock) return;
    const timer = window.setTimeout(() => {
      mutate(draft, {
        // Keep edits made while the previous snapshot was being saved.
        onSettled: () => setDraft((current) => (current === draft ? undefined : current)),
      });
    }, debounceMs);
    return () => window.clearTimeout(timer);
  }, [draft, isPending, mutate, exceedsStock]);

  const change = (id: string, delta: number, product?: Product) => {
    if (!signedIn) return navigate("/login", { state: loginState });
    const saved = query.data;
    if (!saved) return;
    setDraft((current) => {
      const items = current ?? saved;
      const item = items.find((row) => row.product_id === id);
      if (!item) {
        if (!product || !product.stock) return current;
        return [
          ...items,
          {
            product_id: id,
            qty: 1,
            name: product.name,
            price: product.price,
            stock: product.stock,
            image_url: product.image_url,
            product_category: product.category?.name,
          },
        ];
      }
      if (delta > 0 && item.qty >= Math.min(item.stock, 999)) return current;
      const qty = delta === 0 ? 0 : Math.min(item.qty + delta, item.stock);
      if (qty <= 0) return items.filter((row) => row !== item);
      return items.map((row) => (row === item ? { ...row, qty } : row));
    });
  };
  return {
    cart,
    loading: query.isLoading,
    saving: !!draft || isPending,
    exceedsStock,
    adjustStock: () =>
      setDraft(
        cart
          .filter((item) => item.stock > 0)
          .map((item) => ({ ...item, qty: Math.min(item.qty, item.stock) })),
      ),
    total: cart.reduce((total, item) => total + item.price * item.qty, 0),
    error: query.error ?? (draft ? null : error),
    handleAddCart: (id: string) => change(id, 1),
    handleAddProduct: (product: Product) => change(product._id, 1, product),
    handleReduceCart: (id: string) => change(id, -1),
    handleDeleteCart: (id: string) => change(id, 0),
  };
};

export const CartContext = createContext<ReturnType<typeof useCartState> | null>(null);

export const useCart = () => {
  const cart = useContext(CartContext);
  if (!cart) throw new Error("Cart requires MainLayout");
  return cart;
};
