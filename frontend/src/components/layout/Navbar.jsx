import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ShoppingBag } from "lucide-react";

import Container from "./Container";
import Button from "../ui/Button";
import { useCart } from "../../pages/CartContext";

function Navbar() {
  const { totalItems, openCart } = useCart();
  const [animateCart, setAnimateCart] = useState(false);
  useEffect(() => {
    if (totalItems === 0) return;

    setAnimateCart(true);

    const timer = setTimeout(() => {
      setAnimateCart(false);
    }, 300);

    return () => clearTimeout(timer);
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
              href="https://www.instagram.com/naturalchilluy/"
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
            <button
              onClick={openCart}
              type="button"
              aria-label="Abrir carrito"
              className={`
                relative
                text-[#F3EFE6]
                transition-all
                duration-300
                hover:text-[#C7A15A]
                ${animateCart ? "scale-125" : "scale-100"}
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

            <Button
              variant="secondary"
              className="hidden px-4 py-2 sm:inline-flex"
              href="https://wa.me/59895826290"
              target="_blank"
            >
              WhatsApp
            </Button>
          </div>
        </nav>
      </Container>
    </header>
  );
}

export default Navbar;
