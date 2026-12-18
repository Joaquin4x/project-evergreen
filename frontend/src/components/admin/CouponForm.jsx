import { useState } from "react";

const inputClass =
  "w-full rounded-xl border border-[#C7A15A]/20 bg-[#101511] px-4 py-3 text-[#F3EFE6] outline-none transition placeholder:text-[#6F6B62] focus:border-[#C7A15A]";

const text = (value) => (value == null ? "" : String(value));
const numberOrNull = (value) => (value === "" ? null : Number(value));

function Field({ id, label, hint, children }) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-semibold">
        {label}
      </label>
      {children}
      {hint && <p className="mt-1.5 text-xs text-[#8F8A7F]">{hint}</p>}
    </div>
  );
}

/** Alta y edición de cupones. Se monta de nuevo (con `key`) para cada cupón. */
export default function CouponForm({ coupon, saving, serverError, onSave, onCancel }) {
  const [form, setForm] = useState({
    code: coupon?.code ?? "",
    percentage: coupon?.percentage ?? true,
    amount: text(coupon?.amount),
    minimumSubtotal: text(coupon?.minimumSubtotal),
    expiresOn: coupon?.expiresOn ?? "",
    maxUses: text(coupon?.maxUses),
    active: coupon?.active ?? true,
  });

  function set(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    onSave({
      id: coupon?.id,
      code: form.code.trim(),
      percentage: form.percentage,
      amount: Number(form.amount),
      minimumSubtotal: numberOrNull(form.minimumSubtotal),
      expiresOn: form.expiresOn || null,
      maxUses: numberOrNull(form.maxUses),
      active: form.active,
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 text-left">
      <Field id="coupon-code" label="Código" hint="Lo que escribe el cliente. Letras, números o guiones, sin espacios.">
        <input
          id="coupon-code"
          className={`${inputClass} uppercase placeholder:normal-case`}
          value={form.code}
          onChange={(e) => set("code", e.target.value)}
          placeholder="Ej.: VERANO10"
          pattern="\s*[A-Za-z0-9\-]{3,30}\s*"
          title="De 3 a 30 letras, números o guiones"
          required
          autoFocus
        />
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="coupon-type" label="Tipo de descuento">
          <select
            id="coupon-type"
            className={inputClass}
            value={form.percentage ? "percent" : "amount"}
            onChange={(e) => set("percentage", e.target.value === "percent")}
          >
            <option value="percent">Porcentaje (%)</option>
            <option value="amount">Monto fijo ($)</option>
          </select>
        </Field>
        <Field
          id="coupon-amount"
          label={form.percentage ? "Porcentaje" : "Monto en pesos"}
          hint="Se descuenta de los productos, no del envío."
        >
          <input
            id="coupon-amount"
            type="number"
            min="1"
            max={form.percentage ? 90 : undefined}
            step="1"
            className={inputClass}
            value={form.amount}
            onChange={(e) => set("amount", e.target.value)}
            required
          />
        </Field>
      </div>

      <div className="grid gap-5 sm:grid-cols-3">
        <Field id="coupon-min" label="Compra mínima ($)" hint="Vacío: sin mínimo.">
          <input
            id="coupon-min"
            type="number"
            min="0"
            step="1"
            className={inputClass}
            value={form.minimumSubtotal}
            onChange={(e) => set("minimumSubtotal", e.target.value)}
          />
        </Field>
        <Field id="coupon-expires" label="Último día" hint="Vacío: no vence.">
          <input
            id="coupon-expires"
            type="date"
            className={`${inputClass} [color-scheme:dark]`}
            value={form.expiresOn}
            onChange={(e) => set("expiresOn", e.target.value)}
          />
        </Field>
        <Field id="coupon-max" label="Límite de usos" hint="Entre todos. Vacío: sin límite.">
          <input
            id="coupon-max"
            type="number"
            min="1"
            step="1"
            className={inputClass}
            value={form.maxUses}
            onChange={(e) => set("maxUses", e.target.value)}
          />
        </Field>
      </div>

      <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-[#C7A15A]/15 p-4">
        <input
          type="checkbox"
          checked={form.active}
          onChange={(e) => set("active", e.target.checked)}
          className="accent-[#C7A15A]"
        />
        <span className="font-semibold">Activo: los clientes lo pueden usar</span>
      </label>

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
          {saving ? "Guardando…" : coupon ? "Guardar cambios" : "Crear cupón"}
        </button>
      </div>
    </form>
  );
}
