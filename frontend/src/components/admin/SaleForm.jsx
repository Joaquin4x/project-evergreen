import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { PAYMENT_LABELS, apiErrorMessage, registerSale } from "../../services/orderService";
import { getActiveProducts } from "../../services/productService";
import { availableUnits, packOptions, saleUnitLabel } from "../../utils/productUnits";

const inputClass =
  "w-full rounded-xl border border-[#C7A15A]/20 bg-[#101511] px-4 py-3 text-[#F3EFE6] outline-none transition placeholder:text-[#6F6B62] focus:border-[#C7A15A]";

const money = (value) => `$${Number(value).toLocaleString("es-UY")}`;
const newLine = () => ({ key: crypto.randomUUID(), productId: "", grams: null, salted: "", quantity: "1" });

/** Carga una venta hecha por WhatsApp o en persona. Usa los precios de la tienda y descuenta el stock. */
export default function SaleForm({ onSaved, onCancel }) {
  const [products, setProducts] = useState(null);
  const [lines, setLines] = useState(() => [newLine()]);
  const [form, setForm] = useState({
    customerName: "",
    customerPhone: "",
    customerEmail: "",
    notes: "",
    paymentMethod: "CASH",
    paid: true,
    discount: "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    getActiveProducts()
      .then((data) => !cancelled && setProducts([...data].sort((a, b) => a.name.localeCompare(b.name, "es"))))
      .catch((err) => !cancelled && setError(apiErrorMessage(err, "No pudimos cargar los productos.")));
    return () => {
      cancelled = true;
    };
  }, []);

  const set = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }));

  function setLine(key, changes) {
    setLines((current) => current.map((line) => (line.key === key ? { ...line, ...changes } : line)));
  }

  const productOf = (line) => products?.find((p) => p.id === Number(line.productId));
  const unitPrice = (line) => {
    const product = productOf(line);
    if (!product) return 0;
    return packOptions(product).find((pack) => pack.grams === line.grams)?.price ?? Number(product.price);
  };

  const subtotal = lines.reduce((sum, line) => sum + unitPrice(line) * Number(line.quantity), 0);
  const total = subtotal - Number(form.discount);

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      onSaved(
        await registerSale({
          ...form,
          discount: form.discount === "" ? null : Number(form.discount),
          items: lines.map((line) => ({
            productId: Number(line.productId),
            quantity: Number(line.quantity),
            grams: line.grams,
            salted: line.salted === "" ? null : line.salted === "true",
          })),
        }),
      );
    } catch (err) {
      setError(apiErrorMessage(err, "No pudimos registrar la venta."));
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 text-left">
      <div className="space-y-3">
        {lines.map((line, index) => {
          const product = productOf(line);
          const packs = packOptions(product);
          return (
            <fieldset key={line.key} className="rounded-xl border border-[#C7A15A]/15 p-4">
              <legend className="sr-only">Producto {index + 1}</legend>
              <div className="flex flex-wrap items-center gap-3">
                <select
                  aria-label="Producto"
                  required
                  value={line.productId}
                  onChange={(event) => {
                    const next = products.find((p) => p.id === Number(event.target.value));
                    setLine(line.key, {
                      productId: event.target.value,
                      grams: packOptions(next)[0]?.grams ?? null,
                      salted: "",
                    });
                  }}
                  className={`${inputClass} min-w-0 basis-full`}
                >
                  <option value="">{products ? "Elegí un producto" : "Cargando productos…"}</option>
                  {products?.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>

                {packs.length > 0 && (
                  <select
                    aria-label="Tamaño"
                    value={line.grams}
                    onChange={(event) => setLine(line.key, { grams: Number(event.target.value) })}
                    className={`${inputClass} !w-auto`}
                  >
                    {packs.map((pack) => (
                      <option key={pack.grams} value={pack.grams}>
                        {pack.label}
                      </option>
                    ))}
                  </select>
                )}

                {product?.saltChoice && (
                  <select
                    aria-label="Sal"
                    required
                    value={line.salted}
                    onChange={(event) => setLine(line.key, { salted: event.target.value })}
                    className={`${inputClass} !w-auto`}
                  >
                    <option value="">¿Con sal?</option>
                    <option value="true">Con sal</option>
                    <option value="false">Sin sal</option>
                  </select>
                )}

                <input
                  aria-label="Cantidad"
                  type="number"
                  min="1"
                  max="1000"
                  step="1"
                  required
                  value={line.quantity}
                  onChange={(event) => setLine(line.key, { quantity: event.target.value })}
                  className={`${inputClass} !w-24`}
                />

                {product && (
                  <span className="text-sm text-[#8F8A7F]">
                    {saleUnitLabel(product) && `de ${saleUnitLabel(product)} · `}
                    {availableUnits(product, line.grams)} en stock
                  </span>
                )}
                <span className="ml-auto font-semibold">{money(unitPrice(line) * Number(line.quantity))}</span>
                {lines.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setLines((current) => current.filter((l) => l.key !== line.key))}
                    aria-label="Quitar producto"
                    className="rounded-lg border border-red-400/20 p-2 text-red-300 transition hover:bg-red-400/10"
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            </fieldset>
          );
        })}
        <button
          type="button"
          onClick={() => setLines((current) => [...current, newLine()])}
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#C7A15A] hover:underline"
        >
          <Plus size={16} />
          Agregar otro producto
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm">
          <span className="mb-2 block font-semibold">Forma de pago</span>
          <select value={form.paymentMethod} onChange={set("paymentMethod")} className={inputClass}>
            {["CASH", "BANK_TRANSFER"].map((method) => (
              <option key={method} value={method}>
                {PAYMENT_LABELS[method]}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm">
          <span className="mb-2 block font-semibold">Descuento ($, opcional)</span>
          <input
            type="number"
            min="0"
            max={subtotal || undefined}
            step="1"
            value={form.discount}
            onChange={set("discount")}
            className={inputClass}
          />
        </label>
      </div>

      <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-[#C7A15A]/15 p-4">
        <input
          type="checkbox"
          checked={form.paid}
          onChange={(event) => setForm((current) => ({ ...current, paid: event.target.checked }))}
          className="accent-[#C7A15A]"
        />
        <span className="font-semibold">Ya está cobrada</span>
      </label>

      <fieldset className="grid gap-4 sm:grid-cols-2">
        <legend className="mb-2 text-sm font-semibold">Cliente (opcional)</legend>
        <input aria-label="Nombre" placeholder="Nombre" maxLength={150} value={form.customerName} onChange={set("customerName")} className={inputClass} />
        <input aria-label="Teléfono" placeholder="Teléfono" type="tel" maxLength={30} value={form.customerPhone} onChange={set("customerPhone")} className={inputClass} />
        <div className="sm:col-span-2">
          <input aria-label="Email" placeholder="Email" type="email" maxLength={150} value={form.customerEmail} onChange={set("customerEmail")} className={inputClass} />
          <p className="mt-1.5 text-xs text-[#8F8A7F]">Con el email, la venta aparece también en Clientes. No se le manda ningún mail.</p>
        </div>
        <input aria-label="Notas" placeholder="Notas" maxLength={500} value={form.notes} onChange={set("notes")} className={`${inputClass} sm:col-span-2`} />
      </fieldset>

      {error && (
        <p role="alert" className="rounded-xl bg-red-400/10 px-4 py-3 text-sm text-red-200">
          {error}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#C7A15A]/10 pt-5">
        <p className="text-xl font-bold">
          Total <span className="text-[#C7A15A]">{money(total)}</span>
        </p>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-[#C7A15A]/20 px-5 py-3 font-semibold text-[#B8B3A7] transition hover:text-[#F3EFE6]"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={saving || !products}
            className="rounded-xl bg-[#C7A15A] px-6 py-3 font-semibold text-[#101511] transition hover:bg-[#d6b36b] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? "Guardando…" : "Registrar venta"}
          </button>
        </div>
      </div>
    </form>
  );
}
