import { Routes, Route } from "react-router-dom";

import Home from "../pages/Home";
import Catalog from "../pages/Catalog";
import ProductDetail from "../pages/ProductDetail";
import About from "../pages/About";
import Legal from "../pages/Legal";
import Contact from "../pages/Contact";
import OrderStatus from "../pages/OrderStatus";
import Checkout from "../pages/Checkout";
import MixBuilder from "../pages/MixBuilder";
import Login from "../pages/Login";
import Account from "../pages/Account";
import ForgotPassword from "../pages/ForgotPassword";
import ResetPassword from "../pages/ResetPassword";
import AdminLayout from "../components/admin/AdminLayout";
import AdminDashboard from "../pages/admin/AdminDashboard";
import CategoriesAdmin from "../pages/admin/CategoriesAdmin";
import AdminOrders from "../pages/admin/AdminOrders";
import AdminCustomers from "../pages/admin/AdminCustomers";
import AdminCoupons from "../pages/admin/AdminCoupons";
import AdminShipping from "../pages/admin/AdminShipping";
import AdminStore from "../pages/admin/AdminStore";
import AdminProducts from "../pages/admin/AdminProducts";
import AdminLogin from "../pages/admin/AdminLogin";
import RequireAdmin from "../components/admin/RequireAdmin";
import AdminNotFound from "../pages/admin/AdminNotFound";
import NotFound from "../pages/NotFound";

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/catalogo" element={<Catalog />} />
      <Route path="/producto/:id" element={<ProductDetail />} />
      <Route path="/nosotros" element={<About />} />
      <Route path="/terminos" element={<Legal />} />
      <Route path="/contacto" element={<Contact />} />
      <Route path="/armar-mix" element={<MixBuilder />} />
      <Route path="/checkout" element={<Checkout />} />
      <Route path="/pedido" element={<OrderStatus />} />
      <Route path="/pedido/:code" element={<OrderStatus />} />
      <Route path="/ingresar" element={<Login />} />
      <Route path="/mi-cuenta" element={<Account />} />
      <Route path="/recuperar" element={<ForgotPassword />} />
      <Route path="/restablecer" element={<ResetPassword />} />
      <Route path="/admin/login" element={<AdminLogin />} />

      <Route
        path="/admin"
        element={
          <RequireAdmin>
            <AdminLayout />
          </RequireAdmin>
        }
      >
        <Route index element={<AdminDashboard />} />
        <Route path="pedidos" element={<AdminOrders />} />
        <Route path="clientes" element={<AdminCustomers />} />
        <Route path="productos" element={<AdminProducts />} />
        <Route path="categories" element={<CategoriesAdmin />} />
        <Route path="cupones" element={<AdminCoupons />} />
        <Route path="envios" element={<AdminShipping />} />
        <Route path="negocio" element={<AdminStore />} />
        <Route path="*" element={<AdminNotFound />} />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default AppRoutes;