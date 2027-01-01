import { useEffect, useId, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { ScrollText, LogOut, Menu, Shapes, Tags, Truck, Utensils, X } from "lucide-react";
import { useLogoutMutation } from "@/api/auth/authQuery";
import { useAuthStore } from "@/store/authStore";
import { RequestError } from "@/components/ui/RequestError";

const links = [
  { name: "Products", to: "product", icon: Utensils },
  { name: "Categories", to: "category", icon: Shapes },
  { name: "Tags", to: "tag", icon: Tags },
  { name: "Orders", to: "order", icon: Truck },
  { name: "Logs", to: "log", icon: ScrollText },
];

const Brand = ({ onClick }: { onClick?: () => void }) => (
  <Link to="/" onClick={onClick} className="flex items-center gap-2">
    <img src="/img/restoqu-logo-text-white.png" alt="Restoqu home" className="h-7" />
    <span className="rounded-full bg-surface/10 px-2 py-1 text-xs font-medium text-accent">
      Admin
    </span>
  </Link>
);

const menuButton =
  "inline-grid size-11 shrink-0 cursor-pointer place-items-center rounded-xl hover:bg-surface/10 focus-visible:outline-2 focus-visible:outline-accent";

const AdminMenu = ({ onClose }: { onClose?: () => void }) => {
  const user = useAuthStore((state) => state.session?.user);
  const logout = useLogoutMutation();

  return (
    <div className="flex min-h-full flex-col gap-6 p-5 text-surface">
      <div className="flex items-center justify-between gap-2">
        <Brand onClick={onClose} />
        {onClose && (
          <button
            type="button"
            aria-label="Close navigation"
            className={menuButton}
            onClick={onClose}
          >
            <X size={20} />
          </button>
        )}
      </div>
      <div className="space-y-1 border-b border-surface/15 pb-5 wrap-anywhere">
        <p className="text-sm font-medium">{user?.full_name}</p>
        <p className="text-xs text-surface/75">{user?.email}</p>
      </div>
      <nav aria-label="Admin navigation" className="space-y-1.5 text-sm">
        {links.map(({ name, to, icon: Icon }) => (
          <NavLink
            key={to}
            to={"/admin/" + to}
            onClick={onClose}
            className="flex min-h-11 items-center gap-3 rounded-xl px-3 transition-colors hover:bg-surface/10 aria-[current=page]:bg-surface aria-[current=page]:font-medium aria-[current=page]:text-secondary"
          >
            <Icon size={18} />
            {name}
          </NavLink>
        ))}
      </nav>
      <div className="mt-auto space-y-2 border-t border-surface/15 pt-3">
        <RequestError error={logout.error} />
        <button
          type="button"
          className="flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-xl px-3 text-sm hover:bg-surface/10 disabled:opacity-50"
          disabled={logout.isPending}
          onClick={() => logout.mutate()}
        >
          <LogOut size={18} />
          Log out
        </button>
      </div>
    </div>
  );
};

export const AdminNavbar = () => {
  const drawer = useRef<HTMLDialogElement>(null);
  const id = useId();
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const close = () => drawer.current?.close();

  useEffect(() => {
    drawer.current?.close();
  }, [location.key]);

  useEffect(() => {
    if (!open) return;
    const desktop = window.matchMedia("(min-width: 64rem)");
    const handleResize = () => {
      if (desktop.matches) drawer.current?.close();
    };
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    desktop.addEventListener("change", handleResize);
    return () => {
      desktop.removeEventListener("change", handleResize);
      document.body.style.overflow = previous;
    };
  }, [open]);

  return (
    <>
      <header className="sticky top-0 z-30 flex min-h-16 items-center gap-3 bg-secondary px-3 text-surface shadow-sm lg:hidden">
        <button
          type="button"
          aria-label="Open navigation"
          aria-controls={id}
          aria-expanded={open}
          aria-haspopup="dialog"
          className={menuButton}
          onClick={() => {
            drawer.current?.showModal();
            setOpen(true);
          }}
        >
          <Menu size={22} />
        </button>
        <Brand />
      </header>
      <dialog
        id={id}
        ref={drawer}
        aria-label="Admin menu"
        onClose={() => setOpen(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}
        className="fixed inset-y-0 left-0 m-0 h-dvh max-h-none w-[min(85vw,20rem)] max-w-none -translate-x-full overflow-y-auto overscroll-contain bg-secondary p-0 shadow-xl transition-[translate,display,overlay] transition-discrete duration-250 ease-out open:translate-x-0 starting:open:-translate-x-full backdrop:bg-dark/60 motion-reduce:transition-none lg:hidden"
      >
        <AdminMenu onClose={close} />
      </dialog>
      <aside className="sticky top-0 hidden h-dvh overflow-y-auto bg-secondary lg:block">
        <AdminMenu />
      </aside>
    </>
  );
};
