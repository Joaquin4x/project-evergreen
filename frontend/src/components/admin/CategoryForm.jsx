import { useMemo, useState } from "react";
import { ImageOff } from "lucide-react";
import { MAX_CATEGORIES_ON_HOME } from "../../services/categoryService";
import { availableImages, getImageUrl } from "../../utils/imageUrl";

const inputClass =
  "w-full rounded-xl border border-[#C7A15A]/20 bg-[#101511] px-4 py-3 text-[#F3EFE6] outline-none transition placeholder:text-[#6F6B62] focus:border-[#C7A15A]";

const MAX_DESCRIPTION = 160;

/**
 * Alta y edición de categorías. Se monta de nuevo (con `key`) para cada
 * categoría, así el estado inicial sale de las props.
 * `homeFull`: ya hay otras categorías ocupando todos los lugares de la home.
 */
function CategoryForm({ category, homeFull, saving, serverError, onSave, onCancel }) {
  const [form, setForm] = useState({
    name: category?.name ?? "",
    description: category?.description ?? "",
    imageUrl: category?.imageUrl ?? "",
    showOnHome: category?.showOnHome ?? false,
  });
  const [error, setError] = useState("");
  const images = useMemo(() => availableImages(), []);
  const previewUrl = getImageUrl(form.imageUrl);
  const homeBlocked = homeFull && !form.showOnHome;

  function set(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (!form.name.trim()) {
      setError("El nombre es obligatorio.");
      return;
    }
    setError("");
    onSave({
      name: form.name.trim(),
      description: form.description.trim() || null,
      imageUrl: form.imageUrl.trim() || null,
      showOnHome: form.showOnHome,
    });
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5 text-left">
      <div>
        <label htmlFor="category-name" className="mb-2 block text-sm font-semibold">
          Nombre
        </label>
        <input
          id="category-name"
          className={inputClass}
          value={form.name}
          onChange={(e) => set("name", e.target.value)}
          placeholder="Ej.: Frutos secos"
          aria-invalid={Boolean(error)}
          autoFocus
        />
        {error && <p className="mt-1.5 text-sm text-red-300">{error}</p>}
      </div>

      {/* Home */}
      <fieldset className="space-y-5 rounded-2xl border border-[#C7A15A]/15 p-5">
        <legend className="px-2 text-sm font-semibold text-[#C7A15A]">En la página de inicio</legend>

        <label className={`flex items-start gap-3 ${homeBlocked ? "opacity-60" : "cursor-pointer"}`}>
          <input
            type="checkbox"
            checked={form.showOnHome}
            disabled={homeBlocked}
            onChange={(e) => set("showOnHome", e.target.checked)}
            className="mt-1 h-4 w-4 accent-[#C7A15A]"
          />
          <span>
            <span className="block font-semibold">Mostrar en la home</span>
            <span className="block text-sm text-[#B8B3A7]">
              {homeBlocked
                ? `Ya hay ${MAX_CATEGORIES_ON_HOME} categorías en la home. Sacá una para mostrar esta.`
                : `Aparece en la sección "Categorías" (hasta ${MAX_CATEGORIES_ON_HOME}), si tiene productos a la venta.`}
            </span>
          </span>
        </label>

        <div>
          <label htmlFor="category-description" className="mb-2 block text-sm font-semibold">
            Frase
          </label>
          <input
            id="category-description"
            className={inputClass}
            value={form.description}
            maxLength={MAX_DESCRIPTION}
            onChange={(e) => set("description", e.target.value)}
            placeholder="Ej.: Naturales, tostados y salados."
          />
          <p className="mt-1.5 text-xs text-[#8F8A7F]">
            Opcional. Sin frase se muestra cuántos productos tiene. {form.description.length}/{MAX_DESCRIPTION}
          </p>
        </div>

        <div>
          <label htmlFor="category-image" className="mb-2 block text-sm font-semibold">
            Foto
          </label>
          <div className="flex gap-4">
            <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#C7A15A]/15 bg-[#101511]">
              {previewUrl ? (
                <img src={previewUrl} alt="" className="h-full w-full object-cover" />
              ) : (
                <ImageOff size={24} className="text-[#5C5A52]" aria-hidden="true" />
              )}
            </div>
            <div className="min-w-0 flex-1 space-y-2">
              <select
                aria-label="Imagen del sitio"
                className={inputClass}
                value={images.some((image) => image.value === form.imageUrl) ? form.imageUrl : ""}
                onChange={(e) => set("imageUrl", e.target.value)}
              >
                <option value="">La de uno de sus productos / URL propia</option>
                {images.map((image) => (
                  <option key={image.value} value={image.value}>
                    {image.name}
                  </option>
                ))}
              </select>
              <input
                id="category-image"
                className={inputClass}
                value={form.imageUrl}
                onChange={(e) => set("imageUrl", e.target.value)}
                placeholder="https://… o /images/archivo.avif"
              />
              {form.imageUrl && !previewUrl && (
                <p className="text-xs text-amber-200">No encontramos esa imagen en el sitio.</p>
              )}
            </div>
          </div>
        </div>
      </fieldset>

      {serverError && (
        <p role="alert" className="rounded-xl bg-red-400/10 px-4 py-3 text-sm text-red-200">
          {serverError}
        </p>
      )}

      <div className="flex flex-col-reverse gap-3 border-t border-[#C7A15A]/10 pt-5 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-xl border border-[#C7A15A]/20 px-5 py-3 font-semibold text-[#B8B3A7] transition hover:text-[#F3EFE6]"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={saving}
          className="rounded-xl bg-[#C7A15A] px-6 py-3 font-semibold text-[#101511] transition hover:bg-[#d6b36b] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {saving ? "Guardando…" : category ? "Guardar cambios" : "Crear categoría"}
        </button>
      </div>
    </form>
  );
}

export default CategoryForm;
