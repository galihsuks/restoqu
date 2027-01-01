import { Link, Outlet } from "react-router-dom";
import { ButtonLink } from "@/components/ui/Button";

export const AuthLayout = () => (
  <main className="grid min-h-svh menu:grid-cols-2">
    <div className="relative isolate flex flex-col items-center justify-center gap-3 bg-secondary p-6 menu:p-9">
      <img
        alt=""
        className="absolute inset-0 -z-10 size-full object-cover opacity-55"
        src="https://images.unsplash.com/photo-1482049016688-2d3e1b311543?w=1010&auto=format&fit=crop"
      />
      <Link to="/">
        <img alt="Restoqu" className="h-10 md:h-20" src="/img/restoqu-logo-text-white.png" />
      </Link>
      <ButtonLink variant="light" to="/product">
        View menu
      </ButtonLink>
    </div>
    <div className="mx-auto w-full max-w-lg self-center px-6 py-10 lg:px-12">
      <Outlet />
    </div>
  </main>
);
