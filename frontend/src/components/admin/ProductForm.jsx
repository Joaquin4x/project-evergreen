import { useMemo, useState } from "react";
import { ImageOff } from "lucide-react";
import { availableImages, getImageUrl } from "../../utils/imageUrl";
import { GRAMS_PER_UNIT } from "../../utils/productUnits";

const inputClass =
  "w-full rounded-xl border border-[#C7A15A]/20 bg-[#101511] px-4 py-3 text-[#F3EFE6] outline-none transition placeholder:text-[#6F6B62] focus:border-[#C7A15A]";

function Field({ label, hint, error, children, htmlFor }) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-2 block text-sm font-semibold text-[#F3EFE6]">
        {label}
      </label>
      {children}
      {error ? (
        <p className="mt-1.5 text-sm text-red-300">{error}</p>
      ) : (
        hint && <p className="mt-1.5 text-xs text-[#8F8A7F]">{hint}</p>
      )}
    </div>
  );
}

function toForm(product) {
  return {
    name: product?.name ?? "",
    description: product?.description ?? "",
    categoryId: product?.categoryId ? String(product.categoryId) : "",
    price: product?.price != null ? String(product.price) : "",
    stockUnit: product?.stockUnit ?? "UNITS",
    productType: product?.productType ?? "NORMAL",
    stock: product?.stock != null ? String(product.stock) : "",
    minimumStock: product?.minimumStock != null ? String(product.minimumStock) : "",
    imageUrl: product?.imageUrl ?? "",
  };
}

function validate(form) {
  const errors = {};
  const price = Number(form.price);
  const stock = Number(form.stock);
  const minimumStock = Number(form.minimumStock);

  if (!form.name.trim()) errors.name = "El nombre es obligatorio.";
  if (!form.categoryId) errors.categoryId = "Elegí una categoría.";
  if (form.price === "" || !(price > 0)) errors.price = "El precio debe ser mayor a 0.";
  if (form.stock === "" || !Number.isInteger(stock) || stock < 0) {
    errors.stock = "Ingresá un número entero, 0 o más.";
  }
  if (form.minimumStock === "" || !Number.isInteger(minimumStock) || minimumStock < 0) {
    errors.minimumStock = "Ingresá un número entero, 0 o más.";
  }
  if (form.description.length > 1000) errors.description = "Máximo 1000 caracteres.";
  return errors;
}

/**
 * Formulario de alta/edición de producto. Se monta de nuevo para cada producto
 * (key en el padre), así que el estado inicial sale de `product` sin efectos.
 */
export default function ProductForm({ product, categories, saving, serverError, onSave, onCancel }) {
  const [form, setForm] = useState(() => toForm(product));
  const [errors, setErrors] = useState({});
  const images = useMemo(() => availableImages(), []);

  const isGrams = form.stockUnit === "GRAMS";
  const unitChanged = product && product.stockUnit !== form.stockUnit;
  const previewUrl = getImageUrl(form.imageUrl);

  function set(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    onSave({
      name: form.name.trim(),
      description: form.description.trim() || null,
      categoryId: Number(form.categoryId),
      price: Number(form.price),
      stockUnit: form.stockUnit,
      productType: form.productType,
      stock: Number(form.stock),
      minimumStock: Number(form.minimumStock),
      imageUrl: form.imageUrl.trim() || null,
    });
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5 text-left">
      <Field label="Nombre" htmlFor="product-name" error={errors.name}>
        <input
          id="product-name"
          className={inputClass}
          value={form.name}
          onChange={(e) => set("name", e.target.value)}
          placeholder="Ej.: Almendras naturales"
          autoFocus
        />
      </Field>

      <Field
        label="Descripción"
        htmlFor="product-description"
        error={errors.description}
        hint={`${form.description.length}/1000`}
      >
        <textarea
          id="product-description"
          rows={3}
          className={`${inputClass} resize-y`}
          value={form.description}
          onChange={(e) => set("description", e.target.value)}
          placeholder="Lo que ve el cliente en la ficha del producto"
        />
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Categoría" htmlFor="product-category" error={errors.categoryId}>
          <select
            id="product-category"
            className={inputClass}
            value={form.categoryId}
            onChange={(e) => set("categoryId", e.target.value)}
          >
            <option value="">Elegí una categoría</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </Field>

        <Field
          label={isGrams ? "Precio por 100 g" : "Precio por unidad"}
          htmlFor="product-price"
          error={errors.price}
        >
          <div className="relative">
            <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-[#8F8A7F]">
              $
            </span>
            <input
              id="product-price"
              type="number"
              inputMode="decimal"
              min="0"
              step="0.01"
              className={`${inputClass} pl-8`}
              value={form.price}
              onChange={(e) => set("price", e.target.value)}
            />
          </div>
        </Field>
      </div>

      {/* Cómo se vende */}
      <fieldset>
        <legend className="mb-2 text-sm font-semibold text-[#F3EFE6]">¿Cómo se vende?</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {[
            {
              value: "UNITS",
              title: "Por unidad",
              text: "Paquetes, frascos, cremas. El stock se cuenta en unidades.",
            },
            {
              value: "GRAMS",
              title: "A granel",
              text: `Se vende de a ${GRAMS_PER_UNIT} g y se puede usar en "Armá tu mix". El stock se cuenta en gramos.`,
            },
          ].map((option) => (
            <label
              key={option.value}
              className={`flex cursor-pointer gap-3 rounded-xl border p-4 transition ${
                form.stockUnit === option.value
                  ? "border-[#C7A15A] bg-[#C7A15A]/10"
                  : "border-[#C7A15A]/15 hover:border-[#C7A15A]/40"
              }`}
            >
              <input
                type="radio"
                name="stockUnit"
                value={option.value}
                checked={form.stockUnit === option.value}
                onChange={() => set("stockUnit", option.value)}
                className="mt-1 accent-[#C7A15A]"
              />
              <span>
                <span className="block font-semibold">{option.title}</span>
                <span className="block text-sm text-[#B8B3A7]">{option.text}</span>
              </span>
            </label>
          ))}
        </div>
        {unitChanged && (
          <p className="mt-2 rounded-lg bg-amber-400/10 px-3 py-2 text-sm text-amber-200">
            Cambiaste cómo se vende: revisá que el stock esté en {isGrams ? "gramos" : "unidades"}.
          </p>
        )}
      </fieldset>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field
          label={isGrams ? "Stock (gramos)" : "Stock (unidades)"}
          htmlFor="product-stock"
          error={errors.stock}
          hint={
            isGrams && Number(form.stock) > 0
              ? `${(Number(form.stock) / 1000).toLocaleString("es-UY")} kg · ${Math.floor(
                  Number(form.stock) / GRAMS_PER_UNIT,
                )} × ${GRAMS_PER_UNIT} g a la venta`
              : undefined
          }
        >
          <input
            id="product-stock"
            type="number"
            inputMode="numeric"
            min="0"
            step="1"
            className={inputClass}
            value={form.stock}
            onChange={(e) => set("stock", e.target.value)}
          />
        </Field>

        <Field
          label={isGrams ? "Avisar con menos de (g)" : "Avisar con menos de (unidades)"}
          htmlFor="product-min-stock"
          error={errors.minimumStock}
          hint="Stock mínimo: por debajo se marca como stock bajo."
        >
          <input
            id="product-min-stock"
            type="number"
            inputMode="numeric"
            min="0"
            step="1"
            className={inputClass}
            value={form.minimumStock}
            onChange={(e) => set("minimumStock", e.target.value)}
          />
        </Field>
      </div>

      <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[#C7A15A]/15 p-4">
        <input
          type="checkbox"
          checked={form.productType === "MIX"}
          onChange={(e) => set("productType", e.target.checked ? "MIX" : "NORMAL")}
          className="mt-1 accent-[#C7A15A]"
        />
        <span>
          <span className="block font-semibold">Es un mix ya armado</span>
          <span className="block text-sm text-[#B8B3A7]">
            Por ejemplo Mix Premium o granola. No aparece como ingrediente en "Armá tu mix".
          </span>
        </span>
      </label>

      {/* Imagen */}
      <Field
        label="Imagen"
        htmlFor="product-image"
        hint="Elegí una de las imágenes del sitio o pegá la URL de una imagen."
      >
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
              <option value="">Sin imagen / URL propia</option>
              {images.map((image) => (
                <option key={image.value} value={image.value}>
                  {image.name}
                </option>
              ))}
            </select>
            <input
              id="product-image"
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
      </Field>

      {serverError && (
        <p role="alert" className="rounded-xl bg-red-400/10 px-4 py-3 text-sm text-red-200">
          {serverError}
        </p>
      )}

      <div className="flex flex-col-reverse gap-3 border-t border-[#C7A15A]/10 pt-5 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-xl border border-[#C7A15A]/20 px-5 py-3 font-semibold text-[#B8B3A7] transition hover:border-[#C7A15A]/50 hover:text-[#F3EFE6]"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={saving}
          className="rounded-xl bg-[#C7A15A] px-6 py-3 font-semibold text-[#101511] transition hover:bg-[#d6b36b] disabled:cursor-wait disabled:opacity-60"
        >
          {saving ? "Guardando…" : product ? "Guardar cambios" : "Crear producto"}
        </button>
      </div>
    </form>
  );
}
