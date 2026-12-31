import { OrderCard } from "./components/OrderCard";
import { useState } from "react";
import { Link } from "react-router-dom";
import { useLogoutMutation } from "@/api/auth/authQuery";
import { useOrderListQuery } from "@/api/order/orderQuery";
import { usePageTitle } from "@/hooks/usePageTitle";
import { useViewportWidth } from "@/hooks/useViewportWidth";
import { RequestError } from "@/components/ui/RequestError";
import { OrderPagination } from "@/components/ui/OrderPagination";
import { FaArrowRightLong } from "react-icons/fa6";

export const OrderPage = () => {
  const width = useViewportWidth();
  usePageTitle("Order");
  const [page, setPage] = useState(1);
  const query = useOrderListQuery(page);
  const pagination = query.data?.pagination;
  const orders = query.data?.data ?? [];
  const logout = useLogoutMutation();
  const handleLogout = () => logout.mutate();

  return (
    <>
      <div className="page-header">
        <div className="content">
          <div>
            <p className="text-white font-bold">Your</p>
            <h1 className="text-white">Orders</h1>
          </div>
        </div>
        <img
          src="https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?q=80&w=962&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
          alt=""
        />
      </div>
      <div className="konten">
        <div className="container mx-auto py-7">
          <div className="container-account">
            <div className={`sidebar-account ${width <= 700 ? "mb-5 gap-7" : "pe-10 gap-2"}`}>
              <Link to={"/account"} className="btn-teks-aja" style={{ color: "gray" }}>
                My Account
              </Link>
              <Link to={"/order"} className="btn-teks-aja">
                My Orders
              </Link>
              {width > 700 && (
                <button
                  className="btn-coklat mt-4"
                  onClick={() => {
                    handleLogout();
                  }}
                >
                  <p>LOGOUT</p>
                  <FaArrowRightLong />
                </button>
              )}
            </div>
            <div className={`container-order ${width <= 700 ? "" : "ps-10"}`}>
              <RequestError error={query.error ?? logout.error} />
              {orders.map((o, i) => (
                <OrderCard key={o._id} order={o} first={i === 0} />
              ))}
            </div>

            {pagination && <OrderPagination pagination={pagination} setPage={setPage} />}
            {width <= 700 && (
              <button
                className="btn-coklat mt-5"
                onClick={() => {
                  handleLogout();
                }}
              >
                <p>LOGOUT</p>
                <FaArrowRightLong />
              </button>
            )}
          </div>
        </div>
      </div>
    </>
  );
};
