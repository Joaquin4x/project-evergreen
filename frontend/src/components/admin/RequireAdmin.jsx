import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

function RequireAdmin({ children }) {
  const { user, isAdmin, loading, logout } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0B0F0C] text-[#B8B3A7]">
        Verificando sesión...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/admin/login" replace state={{ from: location }} />;
  }

  if (!isAdmin) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#0B0F0C] text-[#F3EFE6]">
        <h1 className="text-2xl font-bold">Acceso restringido</h1>
        <p className="text-[#B8B3A7]">Tu cuenta no tiene permisos de administración.</p>
        <button
          type="button"
          onClick={logout}
          className="rounded-lg border border-[#C7A15A] px-5 py-2 font-semibold text-[#C7A15A] transition hover:bg-[#C7A15A] hover:text-[#101511]"
        >
          Cerrar sesión
        </button>
      </div>
    );
  }

  return children;
}

export default RequireAdmin;
