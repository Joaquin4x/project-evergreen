import { useEffect, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import AdminModal from "../../components/admin/AdminModal";
import CouponForm from "../../components/admin/CouponForm";
import { deleteCoupon, getCoupons, saveCoupon } from "../../services/couponService";
import { apiErrorMessage } from "../../services/orderService";

const money = (value) => `$${Number(value).toLocaleString("es-UY")}`;
const formatDay = (day) => day.split("-").reverse().join("/");

/** Por qué un cupón se puede usar o no, hoy. */
function couponState(coupon) {
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "America/Montevideo" });
  if (!coupon.active) return { label: "Inactivo", tone: "bg-white/5 text-[#B8B3A7]" };
  if (coupon.expiresOn && coupon.expiresOn < today) return { label: "Vencido", tone: "bg-red-400/15 text-red-300" };
  if (coupon.maxUses != null && coupon.uses >= coupon.maxUses) return { label: "Agotado", tone: "bg-amber-400/15 text-amber-300" };
  return { label: "Activo", tone: "bg-emerald-400/15 text-emerald-300" };
}

function couponDetail(coupon) {
  return [
    coupon.minimumSubtotal > 0 ? `Desde ${money(coupon.minimumSubtotal)}` : "Sin mínimo",
    coupon.expiresOn ? `Hasta el ${formatDay(coupon.expiresOn)}` : "No vence",
    coupon.maxUses != null ? `${coupon.uses} de ${coupon.maxUses} usos` : `${coupon.uses} ${coupon.uses === 1 ? "uso" : "usos"}`,
  ].join(" · ");
}

function AdminCoupons() {
  const [coupons, setCoupons] = useState(null);
  const [error, setError] = useState("");
  // Modal abierto: { coupon } (null = nuevo).
  const [modal, setModal] = useState(null);
  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState("");
  // Hay uno de bienvenida por cada cuenta nueva: van aparte para no tapar las promociones.
  const [showWelcome, setShowWelcome] = useState(false);
  const visible = coupons?.filter((c) => Boolean(c.email) === showWelcome);

  useEffect(() => {
    let cancelled = false;
    getCoupons()
      .then((data) => !cancelled && setCoupons(data))
      .catch((err) => !cancelled && setError(apiErrorMessage(err, "No pudimos cargar los cupones.")));
    return () => {
      cancelled = true;
    };
  }, []);

  function openModal(coupon) {
    setModalError("");
    setModal({ coupon });
  }

  async function handleSave(data) {
    setSaving(true);
    setModalError("");
    try {
      const saved = await saveCoupon(data);
      setCoupons((current) =>
        data.id ? current.map((c) => (c.id === saved.id ? saved : c)) : [saved, ...current],
      );
      setShowWelcome(Boolean(saved.email));
      setModal(null);
    } catch (err) {
      setModalError(apiErrorMessage(err, "No pudimos guardar el cupón."));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(coupon) {
    if (!window.confirm(`¿Eliminar el cupón ${coupon.code}? Los pedidos que ya lo usaron no cambian.`)) return;
    setError("");
    try {
      await deleteCoupon(coupon.id);
      setCoupons((current) => current.filter((c) => c.id !== coupon.id));
    } catch (err) {
      setError(apiErrorMessage(err, "No pudimos eliminar el cupón."));
    }
  }

  return (
    <div className="min-h-screen bg-[#101511] px-4 py-8 text-left text-[#F3EFE6] sm:px-8 sm:py-10">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-widest text-[#C7A15A]">Panel de Administración</p>
            <h1 className="mt-2 text-3xl font-bold sm:text-4xl">Cupones</h1>
            <p className="mt-2 text-[#B8B3A7]">Códigos de descuento que el cliente escribe al finalizar la compra.</p>
          </div>
          <button
            type="button"
            onClick={() => openModal(null)}
            className="flex items-center gap-2 self-start rounded-xl bg-[#C7A15A] px-5 py-3 font-semibold text-[#101511] transition hover:bg-[#d6b36b] sm:self-auto"
          >
            <Plus size={20} />
            Nuevo cupón
          </button>
        </div>

        {error && (
          <p role="alert" className="mb-6 text-red-300">
            {error}
          </p>
        )}

        <div className="mb-5 flex flex-wrap gap-2">
          {[
            [false, "Promociones"],
            [true, "De bienvenida"],
          ].map(([value, label]) => (
            <button
              key={label}
              type="button"
              aria-pressed={showWelcome === value}
              onClick={() => setShowWelcome(value)}
              className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${
                showWelcome === value
                  ? "border-[#C7A15A] bg-[#C7A15A] text-[#101511]"
                  : "border-[#C7A15A]/20 text-[#B8B3A7] hover:text-[#C7A15A]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        {showWelcome && (
          <p className="mb-5 text-sm text-[#8F8A7F]">
            Se crean solos y llegan por email a cada cuenta nueva: 10% en la primera compra, un solo uso.
          </p>
        )}

        <div className="overflow-hidden rounded-2xl bg-[#182018] shadow-lg shadow-black/30">
          {!coupons ? (
            !error && <p className="p-10 text-center text-[#B8B3A7]">Cargando cupones…</p>
          ) : visible.length === 0 ? (
            <p className="p-10 text-center text-[#B8B3A7]">Todavía no hay cupones.</p>
          ) : (
            <ul className="divide-y divide-[#C7A15A]/10">
              {visible.map((coupon) => {
                const state = couponState(coupon);
                return (
                  <li key={coupon.id} className="flex flex-wrap items-center gap-4 px-5 py-4">
                    <div className="w-full min-w-0 sm:w-auto sm:flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-mono font-semibold break-all">{coupon.code}</p>
                        <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${state.tone}`}>{state.label}</span>
                      </div>
                      {coupon.email && <p className="mt-1 text-sm break-all text-[#B8B3A7]">{coupon.email}</p>}
                      <p className="mt-1 text-sm text-[#8F8A7F]">{couponDetail(coupon)}</p>
                    </div>
                    <p className="mr-auto text-lg font-bold text-[#C7A15A] sm:mr-0">
                      −{coupon.percentage ? `${coupon.amount} %` : money(coupon.amount)}
                    </p>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => openModal(coupon)}
                        className="flex items-center gap-2 rounded-lg border border-[#C7A15A]/20 px-3 py-2 text-sm font-semibold text-[#C7A15A] transition hover:border-[#C7A15A] hover:bg-[#C7A15A]/10"
                      >
                        <Pencil size={15} />
                        Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(coupon)}
                        aria-label={`Eliminar ${coupon.code}`}
                        className="rounded-lg border border-red-400/20 p-2 text-red-300 transition hover:border-red-400 hover:bg-red-400/10"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      <AdminModal
        isOpen={modal !== null}
        title={modal?.coupon ? `Editar ${modal.coupon.code}` : "Nuevo cupón"}
        onClose={() => setModal(null)}
      >
        {modal !== null && (
          <CouponForm
            key={modal.coupon?.id ?? "new"}
            coupon={modal.coupon}
            saving={saving}
            serverError={modalError}
            onSave={handleSave}
            onCancel={() => setModal(null)}
          />
        )}
      </AdminModal>
    </div>
  );
}

export default AdminCoupons;
