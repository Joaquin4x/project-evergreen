import { useCallback, useState } from "react";
import { Outlet } from "react-router-dom";
import { Menu } from "lucide-react";
import useEscapeKey from "../../hooks/useEscapeKey";
import AdminSidebar from "./AdminSidebar";

function AdminLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = useCallback(() => setMenuOpen(false), []);
  useEscapeKey(menuOpen, closeMenu);

  return (
    <div className="min-h-screen bg-[#0B0F0C] text-[#F3EFE6]">
      <header className="sticky top-0 z-40 flex items-center gap-3 border-b border-[#C7A15A]/10 bg-[#101511] px-4 py-3 lg:hidden">
        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          aria-label="Abrir menú"
          aria-expanded={menuOpen}
          className="rounded-lg p-2 text-[#C7A15A] transition hover:bg-[#C7A15A]/10"
        >
          <Menu size={24} />
        </button>
        <span className="font-bold">Natural Chill · Admin</span>
      </header>

      {menuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true" aria-label="Menú de administración">
          <AdminSidebar onNavigate={closeMenu} />
          <button type="button" onClick={closeMenu} aria-label="Cerrar menú" className="flex-1 bg-black/60" />
        </div>
      )}

      <div className="flex min-h-screen">
        <div className="hidden lg:block">
          <AdminSidebar />
        </div>

        <main className="min-w-0 flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;