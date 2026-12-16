import { Home, ImageOff, Pencil, Trash2 } from "lucide-react";
import { getImageUrl } from "../../utils/imageUrl";

function CategoryTable({ categories, onEdit, onDelete }) {
  if (categories.length === 0) {
    return <p className="p-10 text-center text-[#B8B3A7]">No hay categorías registradas.</p>;
  }

  return (
    <ul className="divide-y divide-[#C7A15A]/10">
      {categories.map((category) => {
        const imageUrl = getImageUrl(category.imageUrl);
        return (
          <li key={category.id} className="flex flex-wrap items-center gap-4 px-5 py-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#101511]">
              {imageUrl ? (
                <img src={imageUrl} alt="" className="h-full w-full object-cover" />
              ) : (
                <ImageOff size={20} className="text-[#5C5A52]" aria-hidden="true" />
              )}
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-semibold">{category.name}</p>
                <span className="rounded-full bg-white/5 px-2 py-0.5 text-xs text-[#B8B3A7]">
                  {category.productCount} {category.productCount === 1 ? "producto" : "productos"}
                </span>
                {category.showOnHome && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#C7A15A]/15 px-2 py-0.5 text-xs text-[#C7A15A]">
                    <Home size={11} aria-hidden="true" />
                    En la home
                  </span>
                )}
              </div>
              <p className="mt-1 truncate text-sm text-[#8F8A7F]">{category.description || "Sin frase"}</p>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => onEdit(category)}
                className="flex items-center gap-2 rounded-lg border border-[#C7A15A]/20 px-3 py-2 text-sm font-semibold text-[#C7A15A] transition hover:border-[#C7A15A] hover:bg-[#C7A15A]/10"
              >
                <Pencil size={15} />
                Editar
              </button>
              <button
                type="button"
                onClick={() => onDelete(category)}
                disabled={category.productCount > 0}
                title={
                  category.productCount > 0
                    ? "Tiene productos: pasalos a otra categoría antes de eliminarla"
                    : "Eliminar categoría"
                }
                aria-label={`Eliminar ${category.name}`}
                className="rounded-lg border border-red-400/20 p-2 text-red-300 transition enabled:hover:border-red-400 enabled:hover:bg-red-400/10 disabled:cursor-not-allowed disabled:opacity-35"
              >
                <Trash2 size={16} />
              </button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export default CategoryTable;
