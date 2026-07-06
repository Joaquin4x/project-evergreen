import { ShoppingBag } from "lucide-react";
import Container from "./Container";
import Button from "../ui/Button";

function Navbar() {
  return (
    <header className="fixed top-0 left-0 z-50 w-full bg-[#101511]/80 backdrop-blur-md border-b border-[#C7A15A]/10">
      <Container>
        <nav className="h-20 flex items-center justify-between">
          <a href="#" className="text-[#F3EFE6] font-bold text-xl tracking-wide">
            Project  Evergreen 
          </a>

          <div className="hidden md:flex items-center gap-8 text-[#B8B3A7] text-base font-medium ">
            <a href="#productos" className="relative text-[#B8B3A7] hover:text-[#C7A15A] transition after:absolute after:left-0 after:-bottom-1 after:h-[1px] after:w-0 after:bg-[#C7A15A] after:transition-all hover:after:w-full">
              Productos
            </a>
            <a href="#nosotros" className="relative text-[#B8B3A7] hover:text-[#C7A15A] transition after:absolute after:left-0 after:-bottom-1 after:h-[1px] after:w-0 after:bg-[#C7A15A] after:transition-all hover:after:w-full"> 
              Nosotros
            </a>
            <a href="#instagram" className="relative text-[#B8B3A7] hover:text-[#C7A15A] transition after:absolute after:left-0 after:-bottom-1 after:h-[1px] after:w-0 after:bg-[#C7A15A] after:transition-all hover:after:w-full">
              Instagram
            </a>
            <a href="#contacto" className="relative text-[#B8B3A7] hover:text-[#C7A15A] transition after:absolute after:left-0 after:-bottom-1 after:h-[1px] after:w-0 after:bg-[#C7A15A] after:transition-all hover:after:w-full">
              Contacto
            </a>
          </div>

          <div className="flex items-center gap-4">
            <button
              type="button"
              className="text-[#F3EFE6] hover:text-[#C7A15A] transition"
              aria-label="Abrir carrito"
            >
              <ShoppingBag size={22} />
            </button>

            <Button variant="secondary" className="hidden sm:inline-flex px-4 py-2">
              WhatsApp
            </Button>
          </div>
        </nav>
      </Container>
    </header>
  );
}

export default Navbar;