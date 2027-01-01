import { useLoginState } from "@/hooks/useLoginState";
import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuthStore } from "@/store/authStore";
import { useCart } from "@/hooks/useCart";
import { Container } from "@/components/ui/Section";
import { ShoppingCart, UserRound, Search } from "lucide-react";

export const Navbar = () => {
  const loginState = useLoginState();
  const session = useAuthStore((state) => state.session);
  const { cart } = useCart();
  const [scrolled, setScrolled] = useState(window.scrollY > 70);
  const navigate = useNavigate();
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 70);
    window.addEventListener("scroll", update);
    return () => window.removeEventListener("scroll", update);
  }, []);
  const count = cart.reduce((sum, item) => sum + item.qty, 0);
  return (
    <nav
      aria-label="Main"
      className={
        "fixed inset-x-0 top-0 z-30 transition-colors " +
        (scrolled
          ? "bg-surface text-primary shadow-sm"
          : "bg-linear-to-b from-dark/60 to-transparent text-surface")
      }
    >
      <Container>
        <div className="flex min-h-14 menu:min-h-16 items-center gap-4 text-sm menu:gap-6">
          <Link to="/">
            <img
              className="hidden h-7 menu:block"
              src={scrolled ? "/img/restoqu-logo-text.png" : "/img/restoqu-logo-text-white.png"}
              alt="Restoqu home"
            />
            <img
              className={"w-4 menu:hidden " + (scrolled ? "" : "brightness-0 invert")}
              src="/img/restoqu-logo-r.png"
              alt="Home"
            />
          </Link>
          <Link className="ml-auto hidden menu:block hover:underline" to="/">
            Home
          </Link>
          <Link className="hidden menu:block hover:underline" to="/product">
            Menu
          </Link>
          <Link className="text-xs menu:text-sm hover:underline" to="/about">
            About
          </Link>
          <form
            className="flex min-w-0 flex-1 items-center border-b border-current menu:ml-auto menu:max-w-44"
            onSubmit={(event) => {
              event.preventDefault();
              const term = String(new FormData(event.currentTarget).get("q") ?? "").trim();
              navigate(term ? "/product?q=" + encodeURIComponent(term) : "/product");
            }}
          >
            <input
              aria-label="Search menu"
              name="q"
              maxLength={100}
              className="text-xs menu:text-sm min-w-0 flex-1 py-1 outline-none placeholder:text-current/80"
              placeholder="Search"
            />
            <button aria-label="Search" className="cursor-pointer p-1">
              <Search className="size-4" />
            </button>
          </form>
          <Link to="/cart" className="relative" aria-label={"Cart, " + count + " items"}>
            <ShoppingCart className="size-4 md:size-5" />
            {count > 0 && (
              <span className="absolute -right-2 -top-2 rounded-full bg-primary px-1 text-[10px] text-surface">
                {count}
              </span>
            )}
          </Link>
          <Link
            aria-label={session ? "My account" : "Log in"}
            to={session ? "/account" : "/login"}
            state={session ? undefined : loginState}
          >
            <UserRound className="size-4 md:size-5" />
          </Link>
        </div>
      </Container>
    </nav>
  );
};
