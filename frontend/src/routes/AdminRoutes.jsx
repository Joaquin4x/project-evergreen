import { Routes, Route } from "react-router-dom";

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

/** Todo el panel, en un archivo aparte que solo descarga quien entra a /admin. */
function AdminRoutes() {
  return (
    <Routes>
      <Route path="login" element={<AdminLogin />} />

      <Route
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
    </Routes>
  );
}

export default AdminRoutes;
