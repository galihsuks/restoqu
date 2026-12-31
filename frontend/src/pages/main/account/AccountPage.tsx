import { usePageTitle } from "@/hooks/usePageTitle";

import { Link } from "react-router-dom";
import { useLogoutMutation } from "@/api/auth/authQuery";
import { useAuthStore } from "@/store/authStore";
import { useViewportWidth } from "@/hooks/useViewportWidth";
import { errorMessage } from "@/api/apiError";
import { FaArrowRightLong } from "react-icons/fa6";

export const AccountPage = () => {
  usePageTitle("Account");
  const width = useViewportWidth();
  const user = useAuthStore((state) => state.session?.user);
  const logout = useLogoutMutation();
  const handleLogout = () => logout.mutate();
  const error = errorMessage(logout.error);

  return (
    <>
      <div className="page-header">
        <div className="content">
          <div>
            <p className="text-white font-bold">Your</p>
            <h1 className="text-white">Profile</h1>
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
              <Link to={"/account"} className="btn-teks-aja">
                My Account
              </Link>
              <Link to={"/order"} className="btn-teks-aja" style={{ color: "gray" }}>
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
            <div className={`text-biru ${width <= 700 ? "" : "ps-10"}`}>
              {error && <div className="message mb-3">{error}</div>}
              <p>Full Name</p>
              <h3 className="mb-5">{user?.full_name}</h3>
              <p>Email</p>
              <h3>{user?.email}</h3>
            </div>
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
