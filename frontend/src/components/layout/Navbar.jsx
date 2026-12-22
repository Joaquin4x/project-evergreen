import { useStore } from "../../context/StoreContext";
import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ShoppingBag, UserRound } from "lucide-react";

import Container from "./Container";
import Button from "../ui/Button";
import MobileMenu from "./MobileMenu";
import { useCart } from "../../pages/useCart";
import { useAuth } from "../../context/AuthContext";

function Navbar() {
  const { store } = useStore();
  const { totalItems, openCart } = useCart();
  const { user } = useAuth();
  const cartButtonRef = useRef(null);
  const previousTotalRef = useRef(totalItems);
  const { pathname } = useLocation();
  const menuButtonRef = useRef(null);
  // El menú móvil se guarda con la ruta en la que se abrió: al navegar se cierra solo.
  const [menuOpenAt, setMenuOpenAt] = useState(null);
  const menuOpen = menuOpenAt === pathname;

  const closeMenu = useCallback(() => {
    setMenuOpenAt(null);
    menuButtonRef.current?.focus();
  }, []);

  const openCartFromMenu = () => {
    setMenuOpenAt(null);
    openCart();
  };

  // Al agregar algo al carrito, el ícono late una vez.
  useEffect(() => {
    const added = totalItems > previousTotalRef.current;
    previousTotalRef.current = totalItems;
    if (!added) return;
    cartButtonRef.current?.animate(
      [{ transform: "scale(1)" }, { transform: "scale(1.25)" }, { transform: "scale(1)" }],
      { duration: 300, easing: "ease-out" },
    );
  }, [totalItems]);

  const linkClass =
    "relative text-[#B8B3A7] hover:text-[#C7A15A] transition after:absolute after:left-0 after:-bottom-1 after:h-[1px] after:w-0 after:bg-[#C7A15A] after:transition-all hover:after:w-full";

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[#C7A15A]/10 bg-[#101511]/80 backdrop-blur-md">
      <Container>
        <nav className="flex h-20 items-center justify-between">
          <Link
            to="/"
            className="text-xl font-bold tracking-wide text-[#F3EFE6]"
          >
            Natural Chill
          </Link>

          <div className="hidden items-center gap-8 md:flex">
            <Link to="/catalogo" className={linkClass}>
              Productos
            </Link>

            <Link to="/armar-mix" className={`${linkClass} whitespace-nowrap`}>
              Armá tu mix
            </Link>

            <Link to="/nosotros" className={linkClass}>
              Nosotros
            </Link>

            <a
              href={`https://www.instagram.com/${store.instagram}/`}
              target="_blank"
              rel="noreferrer"
              className={linkClass}
            >
              Instagram
            </a>

            <Link to="/contacto" className={linkClass}>
              Contacto
            </Link>
          </div>

          <div className="flex items-center gap-4">
            <Link
              to={user ? "/mi-cuenta" : "/ingresar"}
              aria-label={user ? "Mi cuenta" : "Ingresar o crear cuenta"}
              title={user ? "Mi cuenta" : "Ingresar"}
              className="-m-2 p-2 text-[#F3EFE6] transition hover:text-[#C7A15A]"
            >
              <UserRound size={22} />
            </Link>

            <button
              ref={cartButtonRef}
              onClick={openCart}
              type="button"
              aria-label="Abrir carrito"
              className={`
                relative
                -m-2 p-2
                text-[#F3EFE6]
                transition-all
                duration-300
                hover:text-[#C7A15A]
              `}
            >
              <ShoppingBag size={22} />

              {totalItems > 0 && (
                <span
                  className="
                    absolute
                    -top-2
                    -right-2
                    flex
                    h-5
                    w-5
                    items-center
                    justify-center
                    rounded-full
                    bg-[#C7A15A]
                    text-[11px]
                    font-bold
                    text-[#101511]
                  "
                >
                  {totalItems}
                </span>
              )}
            </button>

            {/* El wrapper oculta el botón en móvil: el inline-flex de Button pisaría un "hidden". */}
            <div className="hidden sm:block">
              <Button
                variant="secondary"
                className="px-4 py-2"
                href={store.whatsappUrl}
                target="_blank"
              >
                WhatsApp
              </Button>
            </div>

            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setMenuOpenAt(menuOpen ? null : pathname)}
              aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              className="-mr-2 flex h-10 w-10 flex-col items-center justify-center gap-1.5 rounded-lg text-[#F3EFE6] transition hover:text-[#C7A15A] md:hidden"
            >
              <span className="h-0.5 w-6 rounded-full bg-current" />
              <span className="h-0.5 w-6 rounded-full bg-current" />
              <span className="h-0.5 w-4 self-end rounded-full bg-current mr-2" />
            </button>
          </div>
        </nav>
      </Container>

      <MobileMenu
        open={menuOpen}
        pathname={pathname}
        totalItems={totalItems}
        onClose={closeMenu}
        onOpenCart={openCartFromMenu}
      />
    </header>
  );
}

export default Navbar;
