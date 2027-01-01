import { Outlet } from "react-router-dom";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { CartContext, useCartState } from "@/hooks/useCart";
import { useAuthStore } from "@/store/authStore";

const CartLayout = () => {
  const cart = useCartState();
  return (
    <CartContext.Provider value={cart}>
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </CartContext.Provider>
  );
};

export const MainLayout = () => {
  const owner = useAuthStore((state) => state.session?.user._id);
  return <CartLayout key={owner ?? "guest"} />;
};
