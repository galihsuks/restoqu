import { Shapes, Tags } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { useLogoutMutation } from "@/api/auth/authQuery";
import { useAuthStore } from "@/store/authStore";
import { RequestError } from "@/components/ui/RequestError";
import { FaArrowRightLong } from "react-icons/fa6";
import { MdFastfood } from "react-icons/md";
import { TbTruckDelivery } from "react-icons/tb";

export const AdminNavbar = () => {
  const user = useAuthStore((state) => state.session?.user);
  const location = useLocation();
  const { mutate: handleLogout, error } = useLogoutMutation();
  const checkActivePath = (path: string) => (location.pathname.includes(path) ? "active" : "");

  return (
    <div className="admin-navbar">
      <h3 className="mb-4">
        Admin
        <br />
        Restoqu
      </h3>
      <p>{user?.full_name}</p>
      <p>{user?.email}</p>
      <RequestError error={error} />
      <hr className="my-6" />
      <div className="flex flex-col gap-3" style={{ flex: 1 }}>
        <Link to={"/admin/product"} className={`item ${checkActivePath("product")}`}>
          <MdFastfood />
          <p>Products</p>
        </Link>
        <Link to="/admin/category" className={"item " + checkActivePath("category")}>
          <Shapes size={17} />
          <p>Categories</p>
        </Link>
        <Link to="/admin/tag" className={"item " + checkActivePath("tag")}>
          <Tags size={17} />
          <p>Tags</p>
        </Link>
        <Link to={"/admin/order"} className={`item ${checkActivePath("order")}`}>
          <TbTruckDelivery />
          <p>Orders</p>
        </Link>
      </div>
      <hr className="my-6" />
      <button
        className="btn-putih mt-4"
        onClick={() => {
          handleLogout();
        }}
      >
        <p>LOGOUT</p>
        <FaArrowRightLong />
      </button>
    </div>
  );
};
