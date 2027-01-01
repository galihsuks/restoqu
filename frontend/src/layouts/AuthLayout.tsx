import { ArrowUpRight } from "lucide-react";
import { Link, Outlet } from "react-router-dom";

export const AuthLayout = () => (
  <main className="flex min-h-svh flex-col bg-surface md:grid md:grid-cols-[minmax(0,1fr)_minmax(26rem,1fr)]">
    <header className="relative isolate flex h-[clamp(7.5rem,19svh,10rem)] shrink-0 items-center justify-between gap-3 overflow-hidden bg-secondary px-5 pb-5 sm:px-8 md:h-auto md:flex-col md:justify-center md:gap-6 md:p-8">
      <img
        alt=""
        className="absolute inset-0 -z-20 size-full object-cover"
        src="https://images.unsplash.com/photo-1482049016688-2d3e1b311543?w=1010&auto=format&fit=crop"
      />
      <div className="absolute inset-0 -z-10 bg-linear-to-r from-dark/75 to-dark/40 md:bg-dark/50 md:bg-none" />
      <Link
        to="/"
        className="min-w-0 rounded-lg focus-visible:outline-2 focus-visible:outline-surface"
      >
        <img
          alt="Restoqu"
          className="h-10 max-w-full object-contain md:h-16 lg:h-20"
          src="/img/restoqu-logo-text-white.png"
        />
      </Link>
      <Link
        to="/product"
        className="inline-flex min-h-11 shrink-0 items-center gap-1 rounded-full border border-surface/50 bg-dark/25 px-4 text-xs font-medium text-surface transition-colors hover:bg-surface hover:text-dark md:text-sm"
      >
        View menu
        <ArrowUpRight aria-hidden="true" className="size-4" />
      </Link>
    </header>
    <div className="relative -mt-5 flex flex-1 justify-center rounded-t-3xl bg-surface px-5 py-8 sm:px-10 md:mt-0 md:items-center md:rounded-none md:py-12">
      <div className="w-full min-w-0 max-w-sm">
        <Outlet />
      </div>
    </div>
  </main>
);
