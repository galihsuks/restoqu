import { Link, NavLink } from "react-router-dom";
import { useLogoutMutation } from "@/api/auth/authQuery";
import { useAuthStore } from "@/store/authStore";
import { Shapes, Tags, Truck, Utensils, LogOut } from "lucide-react";
import { RequestError } from "@/components/ui/RequestError";

const links = [
  { name: "Products", to: "product", icon: Utensils },
  { name: "Categories", to: "category", icon: Shapes },
  { name: "Tags", to: "tag", icon: Tags },
  { name: "Orders", to: "order", icon: Truck },
];
export const AdminNavbar = () => {
  const user = useAuthStore((state) => state.session?.user);
  const logout = useLogoutMutation();
  return (
    <aside className="flex flex-col gap-5 bg-secondary p-5 text-surface lg:sticky lg:top-0 lg:h-svh lg:overflow-y-auto lg:p-7">
      <div className="flex items-center justify-between gap-3">
        <Link to="/" className="font-display text-2xl">
          Restoqu
        </Link>
        <span className="text-xs text-accent">Admin</span>
      </div>
      <div className="hidden break-words border-b border-surface/20 pb-5 text-sm lg:block">
        {user?.full_name}
        <p className="text-xs text-surface/75">{user?.email}</p>
      </div>
      <nav className="flex flex-wrap gap-2 text-sm lg:flex-1 lg:flex-col">
        {links.map(({ name, to, icon: Icon }) => (
          <NavLink
            key={to}
            to={"/admin/" + to}
            className="flex items-center gap-2 rounded-xl px-3 py-2.5 hover:bg-surface/10 aria-[current=page]:bg-surface aria-[current=page]:text-secondary"
          >
            <Icon size={16} />
            {name}
          </NavLink>
        ))}
        <button
          className="flex cursor-pointer items-center gap-2 px-3 lg:mt-auto"
          disabled={logout.isPending}
          onClick={() => logout.mutate()}
        >
          <LogOut size={16} />
          Log out
        </button>
      </nav>
      <RequestError error={logout.error} />
    </aside>
  );
};
