import { useEffect, useState } from "react";
import { useShipping } from "../../context/ShippingContext";
import { getShippingRates, saveShippingRates } from "../../services/shippingService";
import { apiErrorMessage } from "../../services/orderService";

const FIELDS = [
  { name: "montevideo", label: "Montevideo ($)", min: 0 },
  { name: "canelones", label: "Canelones ($)", min: 0 },
  { name: "interior", label: "Interior ($)", min: 0 },
  {
    name: "freeFrom",
    label: "Envío gratis desde ($)",
    min: 1,
    hint: "Lo que tienen que sumar los productos, sin contar cupones.",
  },
];

function AdminShipping() {
  const { setRates } = useShipping();
  const [form, setForm] = useState(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getShippingRates()
      .then((data) => !cancelled && setForm(data))
      .catch((err) => !cancelled && setError(apiErrorMessage(err, "No pudimos cargar los costos de envío.")));
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSaved(false);
    try {
      const data = await saveShippingRates(
        Object.fromEntries(FIELDS.map(({ name }) => [name, Number(form[name])])),
      );
      setForm(data);
      setRates(data);
      setSaved(true);
    } catch (err) {
      setError(apiErrorMessage(err, "No pudimos guardar los costos de envío."));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#101511] px-4 py-8 text-left text-[#F3EFE6] sm:px-8 sm:py-10">
      <div className="mx-auto max-w-5xl">
        <p className="text-sm uppercase tracking-widest text-[#C7A15A]">Panel de Administración</p>
        <h1 className="mt-2 text-3xl font-bold sm:text-4xl">Envíos</h1>
        <p className="mt-2 text-[#B8B3A7]">
          Cambian en toda la tienda al guardar. Los pedidos ya hechos conservan su costo.
        </p>

        {!form && !error && <p className="mt-8 text-[#B8B3A7]">Cargando costos…</p>}

        {form && (
          <form onSubmit={handleSubmit} className="mt-8 max-w-2xl rounded-2xl bg-[#182018] p-6 shadow-lg shadow-black/30">
            <div className="grid gap-5 sm:grid-cols-3">
              {FIELDS.map(({ name, label, min, hint }) => (
                <div key={name} className={name === "freeFrom" ? "sm:col-span-3" : ""}>
                  <label htmlFor={`shipping-${name}`} className="mb-2 block text-sm font-semibold">
                    {label}
                  </label>
                  <input
                    id={`shipping-${name}`}
                    type="number"
                    inputMode="numeric"
                    min={min}
                    max="999999"
                    step="1"
                    required
                    value={form[name]}
                    onChange={(e) => {
                      setSaved(false);
                      setForm((current) => ({ ...current, [name]: e.target.value }));
                    }}
                    className="w-full rounded-xl border border-[#C7A15A]/20 bg-[#101511] px-4 py-3 text-[#F3EFE6] outline-none transition focus:border-[#C7A15A]"
                  />
                  {hint && <p className="mt-1.5 text-xs text-[#8F8A7F]">{hint}</p>}
                </div>
              ))}
            </div>
            <p className="mt-5 text-sm text-[#8F8A7F]">El retiro (Pick Up) siempre es gratis.</p>
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-[#C7A15A] px-6 py-3 font-semibold text-[#101511] transition hover:bg-[#d6b36b] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving ? "Guardando…" : "Guardar cambios"}
              </button>
              {saved && (
                <p role="status" className="text-sm text-[#9EAD82]">
                  Costos guardados.
                </p>
              )}
            </div>
          </form>
        )}

        {error && (
          <p role="alert" className="mt-6 text-red-300">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}

export default AdminShipping;
