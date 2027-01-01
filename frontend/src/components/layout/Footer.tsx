import { useLoginState } from "@/hooks/useLoginState";
import { Link } from "react-router-dom";
import { useAuthStore } from "@/store/authStore";

export const Footer = () => {
  const loginState = useLoginState();
  const session = useAuthStore((state) => state.session);
  return (
    <footer className="mt-auto border-t border-line py-6 text-center text-xs menu:text-sm">
      <nav className="flex flex-wrap justify-center gap-x-5 gap-y-2 px-4 text-primary">
        <Link to="/">Home</Link>
        <Link to="/product">Menu</Link>
        <Link to="/about">About</Link>
        <Link to={session ? "/account" : "/login"} state={session ? undefined : loginState}>
          {session ? "Account" : "Log in"}
        </Link>
      </nav>
      <p className="mt-3 text-[10px] menu:text-xs text-muted">
        © {new Date().getFullYear()} Restoqu. All rights reserved.
      </p>
    </footer>
  );
};
