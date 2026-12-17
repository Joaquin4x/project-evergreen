import { useEffect, useState } from "react";
import { ChevronDown, ChevronUp, RefreshCw } from "lucide-react";
import {
  ORDER_STATUS,
  PAYMENT_LABELS,
  SHIPPING_LABELS,
  apiErrorMessage,
  getOrders,
  updateOrderPayment,
  updateOrderStatus,
} from "../../services/orderService";

const FILTERS = [
  { value: "", label: "Todos" },
  ...Object.entries(ORDER_STATUS).map(([value, { label }]) => ({ value, label })),
];

const STATUS_STYLES = {
  CONFIRMED: "bg-sky-400/15 text-sky-300",
  PREPARING: "bg-amber-400/15 text-amber-300",
  READY: "bg-violet-400/15 text-violet-300",
  IN_TRANSIT: "bg-indigo-400/15 text-indigo-300",
  DELIVERED: "bg-emerald-400/15 text-emerald-300",
  COMPLETED: "bg-[#C7A15A]/15 text-[#C7A15A]",
  CANCELLED: "bg-red-400/15 text-red-300",
};

function money(value) {
  return `$${Number(value).toLocaleString("es-UY")}`;
}

function formatDate(value) {
  return new Date(value).toLocaleString("es-UY", {
    dateStyle: "short",
    timeStyle: "short",
  });
}

function StatusBadge({ status }) {
  return (
    <span
      className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${STATUS_STYLES[status]}`}
    >
      {ORDER_STATUS[status].label}
    </span>
  );
}

function OrderDetail({ order, onChanged }) {
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function run(action) {
    setBusy(true);
    setError("");
    try {
      const updated = await action();
      setNote("");
      onChanged(updated);
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  function changeStatus(status) {
    let refund = false;
    if (status === "CANCELLED") {
      if (
        !window.confirm(
          `¿Cancelar el pedido ${order.code}? El stock de sus productos se devolverá.`,
        )
      ) {
        return;
      }
      // Solo un pago de Mercado Pago se puede devolver desde acá; la transferencia se devuelve a mano.
      refund =
        order.paid &&
        order.paymentMethod === "MERCADO_PAGO" &&
        window.confirm(
          `¿Devolver también ${money(order.total)} al cliente por Mercado Pago?\n\nAceptar: devolver el dinero y cancelar.\nCancelar: solo cancelar el pedido (la devolución la hacés vos).`,
        );
    }
    run(() => updateOrderStatus(order.id, status, note, refund));
  }

  const advance = order.nextStatuses.filter((s) => s !== "CANCELLED");
  const canCancel = order.nextStatuses.includes("CANCELLED");

  return (
    <div className="grid gap-8 border-t border-[#C7A15A]/10 bg-[#101511] p-6 lg:grid-cols-3">
      <div className="space-y-1 text-sm text-[#B8B3A7]">
        <p className="mb-2 font-semibold text-[#F3EFE6]">Cliente</p>
        <p>{order.customerName}</p>
        <p>{order.customerPhone}</p>
        <p>{order.customerEmail}</p>
        <p className="pt-2">
          {SHIPPING_LABELS[order.shippingMethod]}
          {order.shippingAddress &&
            ` · ${order.shippingAddress}, ${order.shippingCity}`}
        </p>
        <p>
          {PAYMENT_LABELS[order.paymentMethod]} ·{" "}
          <span className={order.paid ? "text-emerald-300" : "text-amber-300"}>
            {order.paid ? "Pagado" : "Pago pendiente"}
          </span>
          {order.paymentReference && (
            <span className="text-[#8F8A7F]"> · Pago MP n.º {order.paymentReference}</span>
          )}
        </p>
        {order.notes && <p className="pt-2 italic">“{order.notes}”</p>}
      </div>

      <div className="text-sm">
        <p className="mb-2 font-semibold">Productos</p>
        <ul className="space-y-2 text-[#B8B3A7]">
          {order.items.map((item, index) => (
            <li key={index}>
              <div className="flex justify-between gap-3">
                <span>
                  {item.quantity} × {item.name}
                </span>
                <span>{money(item.subtotal)}</span>
              </div>
              {item.components.length > 0 && (
                <p className="text-xs text-[#777F72]">
                  {item.components
                    .map((c) => `${c.name} ${c.grams} g`)
                    .join(" · ")}
                </p>
              )}
            </li>
          ))}
        </ul>
        <div className="mt-3 space-y-1 border-t border-[#C7A15A]/10 pt-3 text-[#B8B3A7]">
          <div className="flex justify-between">
            <span>Envío</span>
            <span>{money(order.shippingCost)}</span>
          </div>
          <div className="flex justify-between font-bold text-[#F3EFE6]">
            <span>Total</span>
            <span>{money(order.total)}</span>
          </div>
        </div>

        <p className="mt-6 mb-2 font-semibold">Historial</p>
        <ul className="space-y-1 text-xs text-[#B8B3A7]">
          {order.statusHistory.map((change, index) => (
            <li key={index}>
              {formatDate(change.changedAt)} · {ORDER_STATUS[change.status].label}
              {change.note && ` — ${change.note}`}
            </li>
          ))}
        </ul>
      </div>

      <div className="space-y-3">
        <p className="text-sm font-semibold">Acciones</p>

        {order.nextStatuses.length > 0 && (
          <input
            value={note}
            onChange={(event) => setNote(event.target.value)}
            maxLength={500}
            placeholder="Nota para el historial (opcional)"
            className="w-full rounded-lg border border-[#C7A15A]/20 bg-[#182018] px-3 py-2 text-sm outline-none focus:border-[#C7A15A]"
          />
        )}

        {advance.map((status) => (
          <button
            key={status}
            type="button"
            disabled={busy}
            onClick={() => changeStatus(status)}
            className="w-full rounded-lg bg-[#C7A15A] px-4 py-2 text-sm font-bold text-[#101511] transition hover:opacity-90 disabled:opacity-50"
          >
            Pasar a “{ORDER_STATUS[status].label}”
          </button>
        ))}

        {order.status !== "CANCELLED" && (
          <button
            type="button"
            disabled={busy}
            onClick={() => run(() => updateOrderPayment(order.id, !order.paid))}
            className="w-full rounded-lg border border-[#C7A15A]/40 px-4 py-2 text-sm font-semibold text-[#C7A15A] transition hover:bg-[#C7A15A]/10 disabled:opacity-50"
          >
            {order.paid ? "Marcar como no pagado" : "Marcar como pagado"}
          </button>
        )}

        {canCancel && (
          <button
            type="button"
            disabled={busy}
            onClick={() => changeStatus("CANCELLED")}
            className="w-full rounded-lg border border-red-400/40 px-4 py-2 text-sm font-semibold text-red-300 transition hover:bg-red-400/10 disabled:opacity-50"
          >
            Cancelar pedido
          </button>
        )}

        {order.nextStatuses.length === 0 && (
          <p className="text-sm text-[#777F72]">
            Este pedido está cerrado y no admite más cambios.
          </p>
        )}

        {error && (
          <p role="alert" className="text-sm text-red-300">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}

function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState("");
  const [expandedId, setExpandedId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Cada cambio de filtro o "Actualizar" suma 1 y vuelve a pedir la lista.
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    getOrders(filter)
      .then((data) => {
        if (!cancelled) {
          setOrders(data);
          setError("");
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(apiErrorMessage(err, "No se pudieron cargar los pedidos."));
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [filter, reloadKey]);

  function reload(nextFilter = filter) {
    setLoading(true);
    setExpandedId(null);
    setFilter(nextFilter);
    setReloadKey((key) => key + 1);
  }

  function handleChanged(updated) {
    setOrders((current) =>
      current
        .map((order) => (order.id === updated.id ? updated : order))
        // Si cambió de estado y hay filtro activo, deja de corresponder a la lista.
        .filter((order) => !filter || order.status === filter),
    );
  }

  return (
    <div className="min-h-screen bg-[#101511] px-8 py-10 text-[#F3EFE6]">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm uppercase tracking-widest text-[#C7A15A]">
              Panel de Administración
            </p>
            <h1 className="mt-2 text-4xl font-bold">Pedidos</h1>
            <p className="mt-2 text-gray-400">
              Prepará, despachá y cerrá los pedidos de la tienda.
            </p>
          </div>

          <button
            type="button"
            onClick={() => reload()}
            className="inline-flex items-center gap-2 rounded-lg border border-[#C7A15A]/30 px-4 py-2 text-sm font-semibold text-[#C7A15A] transition hover:bg-[#C7A15A]/10"
          >
            <RefreshCw size={16} />
            Actualizar
          </button>
        </div>

        <div className="mb-6 flex flex-wrap gap-2">
          {FILTERS.map((option) => (
            <button
              key={option.value || "all"}
              type="button"
              onClick={() => reload(option.value)}
              className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${
                filter === option.value
                  ? "bg-[#C7A15A] text-[#101511]"
                  : "border border-[#C7A15A]/20 text-[#B8B3A7] hover:text-[#F3EFE6]"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>

        {error && (
          <p role="alert" className="mb-6 text-red-300">
            {error}
          </p>
        )}

        <div className="overflow-hidden rounded-2xl border border-[#C7A15A]/10 bg-[#182018]">
          {loading ? (
            <p className="p-8 text-center text-[#B8B3A7]">Cargando pedidos...</p>
          ) : orders.length === 0 ? (
            <p className="p-8 text-center text-[#B8B3A7]">
              No hay pedidos {filter && "en este estado"}.
            </p>
          ) : (
            <ul>
              {orders.map((order) => {
                const expanded = expandedId === order.id;

                return (
                  <li
                    key={order.id}
                    className="border-b border-[#C7A15A]/10 last:border-b-0"
                  >
                    <button
                      type="button"
                      onClick={() => setExpandedId(expanded ? null : order.id)}
                      aria-expanded={expanded}
                      className="grid w-full grid-cols-[1fr_auto] items-center gap-4 px-6 py-4 text-left transition hover:bg-[#1E271E] md:grid-cols-[9rem_1fr_9rem_7rem_8rem_auto]"
                    >
                      <span className="font-mono font-semibold">{order.code}</span>
                      <span className="hidden truncate md:block">
                        {order.customerName}
                      </span>
                      <span className="hidden text-sm text-[#B8B3A7] md:block">
                        {formatDate(order.createdAt)}
                      </span>
                      <span className="hidden font-semibold md:block">
                        {money(order.total)}
                      </span>
                      <span className="hidden md:block">
                        <StatusBadge status={order.status} />
                      </span>
                      {expanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                    </button>

                    {expanded && (
                      <OrderDetail order={order} onChanged={handleChanged} />
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

export default AdminOrders;
