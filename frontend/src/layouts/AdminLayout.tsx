import { Outlet } from "react-router-dom";
import { AdminNavbar } from "@/components/layout/AdminNavbar";

export const AdminLayout = () => (
  <div className="min-h-svh lg:grid lg:grid-cols-[16rem_minmax(0,1fr)]">
    <AdminNavbar />
    <main className="mx-auto w-full max-w-7xl space-y-6 p-5 lg:p-10">
      <Outlet />
    </main>
  </div>
);
