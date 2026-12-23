import { MIX_ROLES } from "../../utils/mixRules";
import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import ImageField from "./ImageField";
import { GRAMS_PER_UNIT, packLabel, unitProfits } from "../../utils/productUnits";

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
    cost: product?.cost != null ? String(product.cost) : "",
    // Paquetes como filas editables: { grams, price, packagingCost } en texto.
    packs: (product?.packs ?? []).map((pack) => ({
      grams: String(pack.grams),
      price: String(pack.price),
      packagingCost: pack.packagingCost != null ? String(pack.packagingCost) : "",
    })),
    mixIngredient: Boolean(product?.mixIngredient),
    mixRole: product?.mixRole ?? "BASE",
    saltChoice: Boolean(product?.saltChoice),
    stockUnit: product?.stockUnit ?? "UNITS",
    productType: product?.productType ?? "NORMAL",
    stock: product?.stock != null ? String(product.stock) : "",
    minimumStock: product?.minimumStock != null ? String(product.minimumStock) : "",
    imageUrl: product?.imageUrl ?? "",
  };
}

function validate(form, product) {
  const errors = {};
  const price = Number(form.price);
  const stock = Number(form.stock);
  const minimumStock = Number(form.minimumStock);

  if (!form.name.trim()) errors.name = "El nombre es obligatorio.";
  if (!form.categoryId) errors.categoryId = "Elegí una categoría.";
  if (form.price === "" || !(price > 0)) errors.price = "El precio debe ser mayor a 0.";
  if (form.cost !== "" && !(Number(form.cost) > 0)) errors.cost = "El costo debe ser mayor a 0.";
  // El backend conserva el costo si llega vacío: avisar en vez de ignorar el borrado.
  if (form.cost === "" && product?.cost != null) errors.cost = "Este producto ya tiene costo: escribí el nuevo.";
  if (form.stock === "" || !Number.isInteger(stock) || stock < 0) {
    errors.stock = "Ingresá un número entero, 0 o más.";
  }
  if (form.minimumStock === "" || !Number.isInteger(minimumStock) || minimumStock < 0) {
    errors.minimumStock = "Ingresá un número entero, 0 o más.";
  }
  if (form.stockUnit === "GRAMS" && form.packs.length > 0) {
    const weights = form.packs.map((pack) => Number(pack.grams));
    const badRow = form.packs.some(
      (pack) =>
        !Number.isInteger(Number(pack.grams)) ||
        Number(pack.grams) < 10 ||
        !(Number(pack.price) > 0) ||
        Number(pack.packagingCost) < 0,
    );
    if (badRow) {
      errors.packs = "Cada paquete necesita un peso en gramos (10 o más), un precio mayor a 0 y un envase que no sea negativo.";
    } else if (new Set(weights).size !== weights.length) {
      errors.packs = "Hay dos paquetes con el mismo peso.";
    }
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
  const [uploading, setUploading] = useState(false);
  const [initialStock] = useState(form.stock);

  const isGrams = form.stockUnit === "GRAMS";
  const profits = unitProfits(form);
  const unitChanged = product && product.stockUnit !== form.stockUnit;

  function set(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  function setPack(index, field, value) {
    setForm((current) => ({
      ...current,
      packs: current.packs.map((pack, i) => (i === index ? { ...pack, [field]: value } : pack)),
    }));
    setErrors((current) => ({ ...current, packs: undefined }));
  }

  function addPack() {
    setForm((current) => ({ ...current, packs: [...current.packs, { grams: "", price: "", packagingCost: "" }] }));
  }

  function dropPack(index) {
    setForm((current) => ({ ...current, packs: current.packs.filter((_, i) => i !== index) }));
    setErrors((current) => ({ ...current, packs: undefined }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    const found = validate(form, product);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    onSave({
      name: form.name.trim(),
      description: form.description.trim() || null,
      categoryId: Number(form.categoryId),
      price: Number(form.price),
      cost: form.cost === "" ? null : Number(form.cost),
      // Los paquetes solo existen para productos a granel.
      packs: isGrams
        ? form.packs
            .map((pack) => ({
              grams: Number(pack.grams),
              price: Number(pack.price),
              packagingCost: pack.packagingCost === "" ? null : Number(pack.packagingCost),
            }))
            .sort((a, b) => a.grams - b.grams)
        : [],
      mixIngredient: isGrams && form.productType !== "MIX" && form.mixIngredient,
      mixRole: form.mixRole,
      saltChoice: form.saltChoice,
      stockUnit: form.stockUnit,
      productType: form.productType,
      // Sin tocar no se envía: mientras se edita puede entrar un pedido.
      ...(product && form.stock === initialStock
        ? {}
        : { stock: Number(form.stock), expectedStock: product?.stock }),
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
          hint={isGrams ? "Se usa en \"Armá tu mix\", y para vender de a 100 g si no hay paquetes." : undefined}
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

        <Field
          label={isGrams ? "Costo por 100 g" : "Costo por unidad"}
          htmlFor="product-cost"
          error={errors.cost}
          hint={
            profits.length > 0
              ? `Ganancia: ${profits
                  .map((p) => `${p.label && `${p.label} `}$${p.profit.toLocaleString("es-UY", { maximumFractionDigits: 2 })} (${p.percent}%)`)
                  .join(" · ")}`
              : `Lo que te cuesta a vos; los clientes no lo ven.${isGrams ? " Si pagás por kilo, dividilo por 10." : ""}`
          }
        >
          <div className="relative">
            <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-[#8F8A7F]">
              $
            </span>
            <input
              id="product-cost"
              type="number"
              inputMode="decimal"
              min="0"
              step="0.01"
              className={`${inputClass} pl-8`}
              value={form.cost}
              onChange={(e) => set("cost", e.target.value)}
              placeholder="Opcional"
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
              text: `Se vende en paquetes (o de a ${GRAMS_PER_UNIT} g). El stock se cuenta en gramos.`,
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
        {isGrams && (
          <div className="mt-4 rounded-xl border border-[#C7A15A]/15 p-4">
            <p className="text-sm font-semibold text-[#F3EFE6]">Paquetes</p>
            <p className="mt-1 text-xs text-[#8F8A7F]">
              Cada paquete descuenta su peso del stock. Sin paquetes, se vende de a {GRAMS_PER_UNIT} g. Envase: lo
              que cuesta la bolsa, etiqueta o frasco de ese paquete; se suma al costo.
            </p>
            <div className="mt-3 space-y-2">
              {form.packs.map((pack, index) => (
                <div key={index} className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <input
                      aria-label={`Peso del paquete ${index + 1} en gramos`}
                      type="number"
                      inputMode="numeric"
                      min="10"
                      step="1"
                      className={`${inputClass} pr-10`}
                      value={pack.grams}
                      onChange={(e) => setPack(index, "grams", e.target.value)}
                      placeholder="Peso"
                    />
                    <span className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-[#8F8A7F]">
                      g
                    </span>
                  </div>
                  <div className="relative flex-1">
                    <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-[#8F8A7F]">
                      $
                    </span>
                    <input
                      aria-label={`Precio del paquete ${index + 1}`}
                      type="number"
                      inputMode="decimal"
                      min="0"
                      step="0.01"
                      className={`${inputClass} pl-8`}
                      value={pack.price}
                      onChange={(e) => setPack(index, "price", e.target.value)}
                      placeholder="Precio"
                    />
                  </div>
                  <div className="relative flex-1">
                    <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-[#8F8A7F]">
                      $
                    </span>
                    <input
                      aria-label={`Costo del envase del paquete ${index + 1}`}
                      title="Bolsa, etiqueta o frasco de este paquete"
                      type="number"
                      inputMode="decimal"
                      min="0"
                      step="0.01"
                      className={`${inputClass} pl-8`}
                      value={pack.packagingCost}
                      onChange={(e) => setPack(index, "packagingCost", e.target.value)}
                      placeholder="Envase"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => dropPack(index)}
                    aria-label={`Quitar el paquete ${index + 1}`}
                    className="rounded-lg p-2 text-[#B8B3A7] transition hover:bg-red-500/10 hover:text-red-300"
                  >
                    <Trash2 size={18} aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
            {errors.packs && <p className="mt-2 text-sm text-red-300">{errors.packs}</p>}
            {form.packs.length < 8 && (
              <button
                type="button"
                onClick={addPack}
                className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-[#C7A15A]/25 px-3 py-1.5 text-sm text-[#C7A15A] transition hover:border-[#C7A15A]"
              >
                <Plus size={16} aria-hidden="true" />
                Agregar paquete
              </button>
            )}
            {form.packs.length > 0 && !errors.packs && (
              <p className="mt-2 text-xs text-[#8F8A7F]">
                En la tienda:{" "}
                {[...form.packs]
                  .filter((pack) => Number(pack.grams) > 0)
                  .sort((a, b) => Number(a.grams) - Number(b.grams))
                  .map((pack) => `${packLabel(Number(pack.grams))} $${pack.price || "?"}`)
                  .join(" · ")}
              </p>
            )}
          </div>
        )}
        {unitChanged && (
          <p className="mt-2 rounded-lg bg-amber-400/10 px-3 py-2 text-sm text-amber-200">
            Cambiaste cómo se vende: revisá que el precio y el costo sean por {isGrams ? "100 g" : "unidad"}, y que el stock esté en {isGrams ? "gramos" : "unidades"}.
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
              ? form.packs.length > 0
                ? `${(Number(form.stock) / 1000).toLocaleString("es-UY")} kg`
                : `${(Number(form.stock) / 1000).toLocaleString("es-UY")} kg · ${Math.floor(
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
          label={isGrams ? "Stock mínimo (gramos)" : "Stock mínimo (unidades)"}
          htmlFor="product-min-stock"
          error={errors.minimumStock}
          hint="Al llegar a esta cantidad te avisamos por mail y se marca como stock bajo."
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

      <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[#C7A15A]/15 p-4">
        <input
          type="checkbox"
          checked={form.saltChoice}
          onChange={(e) => set("saltChoice", e.target.checked)}
          className="mt-1 accent-[#C7A15A]"
        />
        <span>
          <span className="block font-semibold">El cliente elige con sal o sin sal</span>
          <span className="block text-sm text-[#B8B3A7]">
            Mismo precio y mismo stock; la elección queda anotada en el pedido.
          </span>
        </span>
      </label>

      {isGrams && form.productType !== "MIX" && (
        <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[#C7A15A]/15 p-4">
          <input
            type="checkbox"
            checked={form.mixIngredient}
            onChange={(e) => set("mixIngredient", e.target.checked)}
            className="mt-1 accent-[#C7A15A]"
          />
          <span>
            <span className="block font-semibold">Se puede usar en "Armá tu mix"</span>
            <span className="block text-sm text-[#B8B3A7]">
              Aparece como ingrediente del frasco, con su precio por 100 g.
            </span>
          </span>
        </label>
      )}

      {isGrams && form.productType !== "MIX" && form.mixIngredient && (
        <Field
          label='Tipo en "Armá tu mix"'
          htmlFor="product-mix-role"
          hint={MIX_ROLES[form.mixRole].hint}
        >
          <select
            id="product-mix-role"
            className={inputClass}
            value={form.mixRole}
            onChange={(e) => set("mixRole", e.target.value)}
          >
            {Object.entries(MIX_ROLES).map(([value, role]) => (
              <option key={value} value={value}>
                {role.label}
              </option>
            ))}
          </select>
        </Field>
      )}

      {/* Imagen */}
      <Field
        label="Imagen"
        htmlFor="product-image"
        hint="Subí una foto, elegí una del sitio o pegá la URL de una imagen."
      >
        <ImageField
          id="product-image"
          value={form.imageUrl}
          emptyLabel="Sin imagen / URL propia"
          onChange={(imageUrl) => set("imageUrl", imageUrl)}
          onUploadingChange={setUploading}
        />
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
          disabled={saving || uploading}
          className="rounded-xl bg-[#C7A15A] px-6 py-3 font-semibold text-[#101511] transition hover:bg-[#d6b36b] disabled:cursor-wait disabled:opacity-60"
        >
          {saving ? "Guardando…" : product ? "Guardar cambios" : "Crear producto"}
        </button>
      </div>
    </form>
  );
}
