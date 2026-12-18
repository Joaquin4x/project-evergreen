import { Link } from "react-router-dom";
import { SearchX } from "lucide-react";

function AdminNotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#101511] px-4 py-10 text-[#F3EFE6]">
      <div className="flex max-w-md flex-col items-center gap-3 rounded-3xl border border-[#C7A15A]/15 bg-[#182018] p-10 text-center">
        <SearchX className="text-[#C7A15A]" size={44} aria-hidden="true" />
        <h1 className="mt-2 text-2xl font-bold">
          Esta sección no existe
        </h1>
        <p className="text-[#B8B3A7]">
          Revisá la dirección o elegí una sección del menú.
        </p>
        <Link
          to="/admin"
          className="mt-3 inline-block rounded-xl bg-[#C7A15A] px-5 py-3 font-semibold text-[#101511] transition hover:bg-[#d6b36b]"
        >
          Volver al panel
        </Link>
      </div>
    </div>
  );
}

export default AdminNotFound;
