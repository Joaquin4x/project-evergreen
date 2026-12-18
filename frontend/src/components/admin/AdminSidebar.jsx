import {
  LayoutDashboard,
  Package,
  LogOut,
  Tags,
  TicketPercent,
  Truck,
  Store,
  ClipboardList,
  Users,
} from "lucide-react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const links = [
  {
    label: "Dashboard",
    to: "/admin",
    icon: LayoutDashboard,
  },
  {
    label: "Pedidos",
    to: "/admin/pedidos",
    icon: ClipboardList,
  },
  {
    label: "Clientes",
    to: "/admin/clientes",
    icon: Users,
  },
  {
    label: "Productos",
    to: "/admin/productos",
    icon: Package,
  },
  {
    label: "Categorías",
    to: "/admin/categories",
    icon: Tags,
  },
  {
    label: "Cupones",
    to: "/admin/cupones",
    icon: TicketPercent,
  },
  {
    label: "Envíos",
    to: "/admin/envios",
    icon: Truck,
  },
  {
    label: "Datos del negocio",
    to: "/admin/negocio",
    icon: Store,
  },
];

function AdminSidebar({ onNavigate }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/admin/login", { replace: true });
  }

  return (
    <aside className="sticky top-0 flex h-dvh w-72 shrink-0 flex-col overflow-y-auto border-r border-[#C7A15A]/10 bg-[#101511] px-5 py-6 text-[#F3EFE6]">
      <div className="border-b border-[#C7A15A]/10 pb-6">
        <p className="text-xs uppercase tracking-[0.35em] text-[#C7A15A]">
          Administración
        </p>

        <h1 className="mt-3 text-2xl font-bold">Natural Chill</h1>

        <p className="mt-2 text-sm text-[#B8B3A7]">
          Gestión general del negocio
        </p>
      </div>

      <nav className="mt-8 flex flex-1 flex-col gap-2">
        {links.map((link) => {
          const Icon = link.icon;

          return (
            <NavLink
              key={link.to}
              to={link.to}
              onClick={onNavigate}
              end={link.to === "/admin"}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                  isActive
                    ? "bg-[#C7A15A] text-[#101511]"
                    : "text-[#B8B3A7] hover:bg-[#182018] hover:text-[#F3EFE6]"
                }`
              }
            >
              <Icon size={19} />
              {link.label}
            </NavLink>
          );
        })}
      </nav>

      {user && (
        <p className="mt-6 truncate px-1 text-xs text-[#B8B3A7]" title={user.email}>
          {user.email}
        </p>
      )}

      <button
        type="button"
        onClick={handleLogout}
        className="mt-3 flex items-center gap-3 rounded-xl border border-[#C7A15A]/10 px-4 py-3 text-sm font-semibold text-[#B8B3A7] transition hover:border-red-400/40 hover:text-red-400"
      >
        <LogOut size={19} />
        Cerrar sesión
      </button>
    </aside>
  );
}

export default AdminSidebar;