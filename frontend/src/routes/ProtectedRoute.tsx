import { createPath, Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuthStore } from "@/store/authStore";
import type { Role } from "@/interfaces/auth";

export const ProtectedRoute = ({ role }: { role?: Role | "guest" }) => {
  const location = useLocation();
  const user = useAuthStore((state) => state.session?.user);
  if (!user)
    return role === "guest" ? (
      <Outlet />
    ) : (
      <Navigate to="/login" state={{ returnTo: createPath(location) }} replace />
    );
  if (role === "guest") {
    const target = location.state?.returnTo;
    const valid =
      typeof target === "string" &&
      /^\/(?:about|product|cart|checkout|account|order|invoice)?(?:[?#]|$)|^\/(?:product|invoice)\//i.test(
        target,
      );
    if (user.role === "admin") return <Navigate to="/admin/product" replace />;
    return <Navigate to={valid ? target : "/"} replace />;
  }
  if (role && user.role !== role)
    return <Navigate to={user.role === "admin" ? "/admin/product" : "/"} replace />;
  return <Outlet />;
};
