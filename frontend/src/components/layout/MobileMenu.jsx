import { useStore } from "../../context/StoreContext";
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import {
  ChevronRight,
  Leaf,
  Mail,
  MessageCircle,
  PackageSearch,
  ShoppingBag,
  Sparkles,
  Store,
  X,
} from "lucide-react";

const LINKS = [
  { to: "/catalogo", label: "Productos", hint: "Todo el catálogo", Icon: Store },
  { to: "/pedido", label: "Seguí tu pedido", hint: "Con tu código EG-…", Icon: PackageSearch },
  { to: "/nosotros", label: "Nosotros", hint: "Quiénes somos", Icon: Leaf },
  { to: "/contacto", label: "Contacto", hint: "Escribinos tus dudas", Icon: Mail },
];

// lucide-react ya no trae íconos de marcas, así que el de Instagram va dibujado acá.
function InstagramIcon({ size = 20 }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" />
    </svg>
  );
}

/**
 * Menú principal en móvil: panel lateral que entra desde la derecha.
 * Siempre está montado (para animar también al cerrar) e `inert` mientras está cerrado.
 * Se renderiza en <body>: el backdrop-blur del header limitaría un `fixed` a su alto.
 */
export default function MobileMenu({ open, pathname, totalItems, onClose, onOpenCart }) {
  const { store } = useStore();
  const closeButtonRef = useRef(null);

  useEffect(() => {
    if (!open) return;

    closeButtonRef.current?.focus();

    // Sin scroll de fondo mientras el menú está abierto.
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  const isActive = (to) => pathname === to || pathname.startsWith(`${to}/`);
  const mixActive = isActive("/armar-mix");

  return createPortal(
    <div className="md:hidden" inert={!open}>
      {/* Fondo: tocarlo cierra el menú */}
      <div
        aria-hidden="true"
        onClick={onClose}
        className={`fixed inset-0 z-[60] bg-black/60 backdrop-blur-[2px] transition-opacity duration-300 ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      <aside
        id="mobile-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Menú principal"
        className={`fixed inset-y-0 right-0 z-[70] flex w-[86%] max-w-sm flex-col border-l border-[#C7A15A]/15 bg-[#101511] text-left shadow-2xl shadow-black/70 transition-transform duration-300 ease-out motion-reduce:transition-none ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Cabecera del panel */}
        <div className="flex h-20 shrink-0 items-center justify-between border-b border-[#C7A15A]/10 px-5">
          <Link to="/" onClick={onClose} className="text-lg font-bold tracking-wide text-[#F3EFE6]">
            Natural Chill
          </Link>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Cerrar menú"
            className="-mr-2 rounded-full p-2 text-[#B8B3A7] transition hover:bg-[#C7A15A]/10 hover:text-[#C7A15A]"
          >
            <X size={24} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-6">
          {/* Destacado: armar mix */}
          <Link
            to="/armar-mix"
            onClick={onClose}
            aria-current={mixActive ? "page" : undefined}
            className={`group relative flex items-center gap-4 overflow-hidden rounded-2xl border p-4 transition ${
              mixActive
                ? "border-[#C7A15A] bg-[#C7A15A]/20"
                : "border-[#C7A15A]/40 bg-gradient-to-br from-[#C7A15A]/25 to-[#C7A15A]/5 hover:border-[#C7A15A]"
            }`}
          >
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#C7A15A] text-[#101511]">
              <Sparkles size={22} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-bold text-[#F3EFE6]">Armá tu mix</span>
              <span className="block text-sm text-[#B8B3A7]">Elegí tus frutos secos, hasta 500 g</span>
            </span>
            <ChevronRight
              size={20}
              className="shrink-0 text-[#C7A15A] transition group-hover:translate-x-0.5"
            />
          </Link>

          {/* Secciones */}
          <ul className="mt-6 space-y-1">
            {LINKS.map(({ to, label, hint, Icon }) => {
              const active = isActive(to);
              return (
                <li key={to}>
                  <Link
                    to={to}
                    onClick={onClose}
                    aria-current={active ? "page" : undefined}
                    className={`group flex items-center gap-4 rounded-xl px-3 py-3 transition ${
                      active ? "bg-[#C7A15A]/10" : "hover:bg-white/5"
                    }`}
                  >
                    <span
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border transition ${
                        active
                          ? "border-[#C7A15A]/50 text-[#C7A15A]"
                          : "border-white/10 text-[#B8B3A7] group-hover:text-[#C7A15A]"
                      }`}
                    >
                      <Icon size={19} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span
                        className={`block font-semibold ${active ? "text-[#C7A15A]" : "text-[#F3EFE6]"}`}
                      >
                        {label}
                      </span>
                      <span className="block truncate text-sm text-[#8F8A7F]">{hint}</span>
                    </span>
                    <ChevronRight size={18} className="shrink-0 text-[#5C5A52]" />
                  </Link>
                </li>
              );
            })}
          </ul>

          {/* Carrito */}
          <button
            type="button"
            onClick={onOpenCart}
            className="mt-6 flex w-full items-center gap-4 rounded-xl border border-white/10 px-3 py-3 text-left transition hover:border-[#C7A15A]/40 hover:bg-white/5"
          >
            <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white/5 text-[#F3EFE6]">
              <ShoppingBag size={19} />
              {totalItems > 0 && (
                <span className="absolute -top-1.5 -right-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#C7A15A] px-1 text-[11px] font-bold text-[#101511]">
                  {totalItems}
                </span>
              )}
            </span>
            <span className="flex-1">
              <span className="block font-semibold text-[#F3EFE6]">Ver carrito</span>
              <span className="block text-sm text-[#8F8A7F]">
                {totalItems === 0
                  ? "Todavía está vacío"
                  : `${totalItems} ${totalItems === 1 ? "producto" : "productos"}`}
              </span>
            </span>
          </button>
        </div>

        {/* Pie: contacto */}
        <div className="shrink-0 border-t border-[#C7A15A]/10 px-5 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          <a
            href={store.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={onClose}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] px-4 py-3 font-semibold text-[#0B2914] transition hover:opacity-90"
          >
            <MessageCircle size={20} />
            Escribinos por WhatsApp
          </a>
          <a
            href={`https://www.instagram.com/${store.instagram}/`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={onClose}
            className="mt-3 flex items-center justify-center gap-2 py-2 text-sm text-[#B8B3A7] transition hover:text-[#C7A15A]"
          >
            <InstagramIcon size={18} />
            @{store.instagram}
          </a>
        </div>
      </aside>
    </div>,
    document.body,
  );
}
