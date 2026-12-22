import { lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";

// Las páginas a las que más se llega desde afuera (inicio, catálogo, producto) van en la
// descarga inicial; el resto se descarga recién al abrirlas.
import Home from "../pages/Home";
import Catalog from "../pages/Catalog";
import ProductDetail from "../pages/ProductDetail";

const About = lazy(() => import("../pages/About"));
const Legal = lazy(() => import("../pages/Legal"));
const Contact = lazy(() => import("../pages/Contact"));
const OrderStatus = lazy(() => import("../pages/OrderStatus"));
const Checkout = lazy(() => import("../pages/Checkout"));
const MixBuilder = lazy(() => import("../pages/MixBuilder"));
const Login = lazy(() => import("../pages/Login"));
const Account = lazy(() => import("../pages/Account"));
const ForgotPassword = lazy(() => import("../pages/ForgotPassword"));
const ResetPassword = lazy(() => import("../pages/ResetPassword"));
const NotFound = lazy(() => import("../pages/NotFound"));
const AdminRoutes = lazy(() => import("./AdminRoutes"));

function AppRoutes() {
  return (
    <Suspense fallback={<main className="min-h-screen bg-[#101511]" />}>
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
        <Route path="/admin/*" element={<AdminRoutes />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}

export default AppRoutes;
