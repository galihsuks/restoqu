import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCartQuery } from "@/api/cart/cartQuery";
import { useAuthStore } from "@/store/authStore";
import { IoCartOutline, IoCart } from "react-icons/io5";
import { RiSearchFill, RiSearchLine, RiUser3Fill, RiUser3Line } from "react-icons/ri";

export const Navbar = () => {
  const userToken = useAuthStore((state) => state.session?.token);
  const { data: cart = [] } = useCartQuery();
  const [scrollY, setScrollY] = useState(0);
  const [hoverSearch, setHoverSearch] = useState(false);
  const [hoverCart, setHoverCart] = useState(false);
  const [hoverUser, setHoverUser] = useState(false);
  const [search, setSearch] = useState("");
  const navigator = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      setScrollY(window.scrollY);
    };
    window.addEventListener("scroll", handleScroll);
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    navigator("/product?q=" + encodeURIComponent(search));
  };

  return (
    <>
      <nav className={`${scrollY > 70 ? "putih" : ""}`}>
        <div className={`logo-hp ${scrollY > 70 ? "hide" : ""}`}>
          <img className="logo-text" src="/img/restoqu-logo-text-white.png" alt="" />
        </div>
        <div className="nav container py-2">
          <div className="flex gap-2 items-center">
            <img
              className="logo-text"
              src={`/img/restoqu-logo-text${scrollY > 70 ? "" : "-white"}.png`}
              alt=""
            />
            <img className="logo-r" src="/img/restoqu-logo-r.png" alt="" />
          </div>
          <div className="list">
            <Link to={"/"}>Home</Link>
            <Link to={"/product"}>Products</Link>
          </div>
          <div className="icons">
            <form onSubmit={handleSearch} className="flex items-center gap-2">
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                }}
              />
              <button
                type="submit"
                className="icon"
                onMouseEnter={() => {
                  setHoverSearch(true);
                }}
                onMouseLeave={() => {
                  setHoverSearch(false);
                }}
              >
                {hoverSearch ? <RiSearchFill /> : <RiSearchLine />}
              </button>
            </form>
            <Link
              to={"/cart"}
              className="icon"
              onMouseEnter={() => {
                setHoverCart(true);
              }}
              onMouseLeave={() => {
                setHoverCart(false);
              }}
            >
              {cart.length > 0 && (
                <span>
                  {cart.reduce((prev, curr) => {
                    return prev + curr.qty;
                  }, 0)}
                </span>
              )}
              {hoverCart ? <IoCart /> : <IoCartOutline />}
            </Link>
            <Link
              to={userToken ? "/account" : "/login"}
              className="icon"
              onMouseEnter={() => {
                setHoverUser(true);
              }}
              onMouseLeave={() => {
                setHoverUser(false);
              }}
            >
              {hoverUser ? <RiUser3Fill /> : <RiUser3Line />}
            </Link>
          </div>
        </div>
      </nav>
    </>
  );
};
