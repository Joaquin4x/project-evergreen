import { useState } from "react";
import { checkCoupon } from "../../services/couponService";
import { apiErrorMessage } from "../../services/orderService";

/** Campo de cupón del checkout. `coupon`: { code, discount, subtotal } ya validado, o null. */
export default function CouponField({ coupon, subtotal, email, onChange }) {
  const [code, setCode] = useState("");
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState("");

  async function apply(event) {
    event.preventDefault();
    const trimmed = code.trim().toUpperCase();
    if (!trimmed) return;
    setChecking(true);
    setError("");
    try {
      onChange({ code: trimmed, discount: await checkCoupon(trimmed, subtotal, email), subtotal });
      setCode("");
    } catch (err) {
      setError(apiErrorMessage(err, "No pudimos verificar el cupón. Intentá de nuevo."));
    } finally {
      setChecking(false);
    }
  }

  if (coupon) {
    return (
      <div className="flex items-center justify-between gap-3 rounded-lg bg-[#101511] px-4 py-3 text-sm">
        <span className="min-w-0 break-all">
          Cupón <strong>{coupon.code}</strong> aplicado
        </span>
        <button type="button" onClick={() => onChange(null)} className="shrink-0 text-[#C7A15A] hover:underline">
          Quitar
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={apply}>
      <div className="flex gap-2">
        <input
          aria-label="Cupón de descuento"
          value={code}
          onChange={(e) => {
            setCode(e.target.value);
            setError("");
          }}
          maxLength={30}
          autoComplete="off"
          autoCapitalize="characters"
          placeholder="Cupón de descuento"
          className="min-w-0 flex-1 rounded-lg border border-[#C7A15A]/20 bg-[#101511] px-4 py-3 text-sm uppercase outline-none placeholder:normal-case focus:border-[#C7A15A]"
        />
        <button
          type="submit"
          disabled={checking || !code.trim()}
          className="rounded-lg border border-[#C7A15A]/40 px-4 text-sm font-semibold text-[#C7A15A] transition hover:bg-[#C7A15A]/10 disabled:opacity-50"
        >
          {checking ? "…" : "Aplicar"}
        </button>
      </div>
      {error && (
        <p role="alert" className="mt-2 text-left text-sm text-red-300">
          {error}
        </p>
      )}
    </form>
  );
}
