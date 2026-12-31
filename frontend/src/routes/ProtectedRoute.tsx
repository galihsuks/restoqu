import { Navigate, Outlet } from "react-router-dom";
import { useAuthStore } from "@/store/authStore";
import type { Role } from "@/interfaces/auth";

export const ProtectedRoute = ({ role }: { role?: Role | "guest" }) => {
  const user = useAuthStore((state) => state.session?.user);
  if (!user) return role === "guest" ? <Outlet /> : <Navigate to="/login" replace />;
  if (role && user.role !== role)
    return <Navigate to={user.role === "admin" ? "/admin/product" : "/"} replace />;
  return <Outlet />;
};
