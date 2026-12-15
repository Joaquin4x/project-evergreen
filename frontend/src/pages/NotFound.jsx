import { Link } from "react-router-dom";
import { Compass } from "lucide-react";
import Container from "../components/layout/Container";

function NotFound() {
  return (
    <main className="min-h-screen bg-[#101511] pt-28 pb-20 text-[#F3EFE6]">
      <Container>
        <div className="mx-auto flex max-w-xl flex-col items-center gap-4 py-16 text-center">
          <Compass className="text-[#C7A15A]" size={56} aria-hidden="true" />
          <span className="mt-2 block text-xs uppercase tracking-[0.35em] text-[#C7A15A]">
            Error 404
          </span>
          <h1 className="text-4xl font-bold md:text-5xl">Esta página no existe</h1>
          <p className="text-[#B8B3A7]">
            Puede que el enlace esté mal escrito o que la página ya no esté. Probá con alguna de
            estas:
          </p>

          <div className="mt-4 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              to="/catalogo"
              className="rounded-lg bg-[#C7A15A] px-6 py-3 font-semibold text-[#101511] transition hover:opacity-90"
            >
              Ver el catálogo
            </Link>
            <Link
              to="/"
              className="rounded-lg border border-[#C7A15A] px-6 py-3 font-semibold text-[#C7A15A] transition hover:bg-[#C7A15A] hover:text-[#101511]"
            >
              Ir al inicio
            </Link>
          </div>

          <p className="mt-4 text-sm text-[#8F8A7F]">
            ¿Buscás tu pedido?{" "}
            <Link to="/pedido" className="text-[#C7A15A] underline-offset-4 hover:underline">
              Seguilo con tu código
            </Link>
          </p>
        </div>
      </Container>
    </main>
  );
}

export default NotFound;
