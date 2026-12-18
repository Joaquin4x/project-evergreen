import { useEffect, useState } from "react";
import { apiErrorMessage } from "../../services/orderService";

/**
 * Pantalla del panel para un único registro de ajustes. Cada campo: { name, label, hint, wide } más los
 * atributos del input; los de type "number" se mandan como número. `load`, `save` y `fields` tienen que ser estables.
 */
export default function SettingsForm({ title, intro, fields, load, save, onSaved }) {
  const [form, setForm] = useState(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    let cancelled = false;
    load()
      .then((data) => !cancelled && setForm(data))
      .catch((err) => !cancelled && setError(apiErrorMessage(err, "No pudimos cargar los datos.")));
    return () => {
      cancelled = true;
    };
  }, [load]);

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSaved(false);
    try {
      const data = await save(
        Object.fromEntries(
          fields.map(({ name, type }) => [name, type === "number" ? Number(form[name]) : form[name].trim()]),
        ),
      );
      setForm(data);
      onSaved(data);
      setSaved(true);
    } catch (err) {
      setError(apiErrorMessage(err, "No pudimos guardar los cambios."));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#101511] px-4 py-8 text-left text-[#F3EFE6] sm:px-8 sm:py-10">
      <div className="mx-auto max-w-5xl">
        <p className="text-sm uppercase tracking-widest text-[#C7A15A]">Panel de Administración</p>
        <h1 className="mt-2 text-3xl font-bold sm:text-4xl">{title}</h1>
        <p className="mt-2 text-[#B8B3A7]">{intro}</p>

        {!form && !error && <p className="mt-8 text-[#B8B3A7]">Cargando…</p>}

        {form && (
          <form onSubmit={handleSubmit} className="mt-8 max-w-2xl rounded-2xl bg-[#182018] p-6 shadow-lg shadow-black/30">
            <div className="grid gap-5 sm:grid-cols-2">
              {fields.map(({ name, label, hint, wide, ...input }) => (
                <div key={name} className={wide ? "sm:col-span-2" : ""}>
                  <label htmlFor={`setting-${name}`} className="mb-2 block text-sm font-semibold">
                    {label}
                  </label>
                  <input
                    id={`setting-${name}`}
                    required
                    value={form[name]}
                    onChange={(e) => {
                      setSaved(false);
                      setForm((current) => ({ ...current, [name]: e.target.value }));
                    }}
                    className="w-full rounded-xl border border-[#C7A15A]/20 bg-[#101511] px-4 py-3 text-[#F3EFE6] outline-none transition focus:border-[#C7A15A]"
                    {...input}
                  />
                  {hint && <p className="mt-1.5 text-xs text-[#8F8A7F]">{hint}</p>}
                </div>
              ))}
            </div>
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
                  Cambios guardados.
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
