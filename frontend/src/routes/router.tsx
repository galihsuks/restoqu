import { createBrowserRouter, Outlet } from "react-router-dom";
import { lazy, Suspense } from "react";
import { MainLayout } from "@/layouts/MainLayout";
import { AdminLayout } from "@/layouts/AdminLayout";
import { AuthLayout } from "@/layouts/AuthLayout";
import { Loader } from "@/components/ui/Loader";
import { ErrorPage } from "@/components/templates/ErrorPage";
import { ProtectedRoute } from "./ProtectedRoute";

const About = lazy(() =>
  import("@/pages/main/about/AboutPage").then((module) => ({ default: module.AboutPage })),
);

const Home = lazy(() =>
  import("@/pages/main/home/HomePage").then((module) => ({ default: module.HomePage })),
);

const Product = lazy(() =>
  import("@/pages/main/product/ProductPage").then((module) => ({ default: module.ProductPage })),
);

const ProductDetail = lazy(() =>
  import("@/pages/main/product/ProductDetailPage").then((module) => ({
    default: module.ProductDetailPage,
  })),
);

const Cart = lazy(() =>
  import("@/pages/main/cart/CartPage").then((module) => ({ default: module.CartPage })),
);

const Account = lazy(() =>
  import("@/pages/main/account/AccountPage").then((module) => ({ default: module.AccountPage })),
);

const Checkout = lazy(() =>
  import("@/pages/main/checkout/CheckoutPage").then((module) => ({ default: module.CheckoutPage })),
);

const Invoice = lazy(() =>
  import("@/pages/main/invoice/InvoicePage").then((module) => ({ default: module.InvoicePage })),
);

const Order = lazy(() =>
  import("@/pages/main/order/OrderPage").then((module) => ({ default: module.OrderPage })),
);

const AdminProduct = lazy(() =>
  import("@/pages/admin/product/AdminProductPage").then((module) => ({
    default: module.AdminProductPage,
  })),
);

const AdminProductDetail = lazy(() =>
  import("@/pages/admin/product/AdminProductDetailPage").then((module) => ({
    default: module.AdminProductDetailPage,
  })),
);

const AdminCatalog = lazy(() =>
  import("@/pages/admin/catalog/AdminCatalogPage").then((module) => ({
    default: module.AdminCatalogPage,
  })),
);
const AdminLog = lazy(() =>
  import("@/pages/admin/log/AdminLogPage").then((module) => ({ default: module.AdminLogPage })),
);

const AdminOrder = lazy(() =>
  import("@/pages/admin/order/AdminOrderPage").then((module) => ({
    default: module.AdminOrderPage,
  })),
);

const Login = lazy(() =>
  import("@/pages/auth/LoginPage").then((module) => ({ default: module.LoginPage })),
);

const Register = lazy(() =>
  import("@/pages/auth/RegisterPage").then((module) => ({ default: module.RegisterPage })),
);

export const appRouter = createBrowserRouter([
  {
    element: (
      <Suspense fallback={<Loader />}>
        <Outlet />
      </Suspense>
    ),
    errorElement: <ErrorPage title="Something went wrong" />,
    children: [
      {
        path: "/",
        element: <MainLayout />,
        children: [
          { index: true, element: <Home /> },
          { path: "about", element: <About /> },
          { path: "product", element: <Product /> },
          { path: "product/:id", element: <ProductDetail /> },
          {
            element: <ProtectedRoute />,
            children: [{ path: "invoice/:order_id", element: <Invoice /> }],
          },
          {
            element: <ProtectedRoute role="user" />,
            children: [
              { path: "cart", element: <Cart /> },
              { path: "checkout", element: <Checkout /> },
              { path: "account", element: <Account /> },
              { path: "order", element: <Order /> },
            ],
          },
        ],
      },
      {
        element: <ProtectedRoute role="guest" />,
        children: [
          {
            element: <AuthLayout />,
            children: [
              { path: "login", element: <Login /> },
              { path: "regist", element: <Register /> },
            ],
          },
        ],
      },
      {
        element: <ProtectedRoute role="admin" />,
        children: [
          {
            path: "admin",
            element: <AdminLayout />,
            children: [
              { path: "product", element: <AdminProduct /> },
              { path: "product/add", element: <AdminProductDetail /> },
              { path: "product/edit/:product_id", element: <AdminProductDetail /> },
              { path: "category", element: <AdminCatalog key="categories" kind="categories" /> },
              { path: "tag", element: <AdminCatalog key="tags" kind="tags" /> },
              { path: "order", element: <AdminOrder /> },
              { path: "log", element: <AdminLog /> },
            ],
          },
        ],
      },
      { path: "*", element: <ErrorPage title="404 • Page not found" /> },
    ],
  },
]);
