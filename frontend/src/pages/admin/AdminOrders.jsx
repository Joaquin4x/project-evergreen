import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ChevronDown, ChevronUp, MessageCircle, Plus, RefreshCw, Search } from "lucide-react";
import AdminModal from "../../components/admin/AdminModal";
import SaleForm from "../../components/admin/SaleForm";
import { normalize, whatsappUrl } from "../../utils/text";
import {
  ORDER_STATUS,
  ORDER_STATUS_STYLES,
  PAYMENT_LABELS,
  SHIPPING_LABELS,
  apiErrorMessage,
  getOrders,
  updateOrderPayment,
  updateOrderStatus,
} from "../../services/orderService";

const UNPAID = "UNPAID";

const FILTERS = [
  { value: "", label: "Todos" },
  { value: UNPAID, label: "Falta cobrar" },
  ...Object.entries(ORDER_STATUS).map(([value, { label }]) => ({ value, label })),
];

/** Sin cobrar, también si ya se entregó. Lo cancelado no se debe. */
const isUnpaid = (order) => !order.paid && order.status !== "CANCELLED";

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
      className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${ORDER_STATUS_STYLES[status]}`}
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
          `¿${order.offWeb ? "Anular la venta" : "Cancelar el pedido"} ${order.code}? El stock de sus productos se devolverá.`,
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
    if (
      status === "COMPLETED" &&
      !order.paid &&
      !window.confirm(
        `Falta cobrar ${money(order.total)} del pedido ${order.code}. ¿Finalizarlo igual?\n\nSi ya lo cobraste, tocá Cancelar y marcalo como pagado primero.`,
      )
    ) {
      return;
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
        <p className="break-words">{order.customerEmail}</p>
        {order.customerPhone && (
          <a
            href={whatsappUrl(
              order.customerPhone,
              `Hola ${order.customerName}, te escribimos de Natural Chill por tu ${order.offWeb ? "compra" : "pedido"} ${order.code}.`,
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 pt-1 font-semibold text-emerald-300 hover:underline"
          >
            <MessageCircle size={16} aria-hidden="true" />
            Escribir por WhatsApp
          </a>
        )}
        <p className="pt-2">
          {order.offWeb ? "Venta fuera de la web" : SHIPPING_LABELS[order.shippingMethod]}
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
        {order.paymentAlert && (
          <p role="alert" className="mt-2 rounded-lg bg-red-400/10 px-3 py-2 whitespace-pre-line text-red-200">
            {order.paymentAlert}
          </p>
        )}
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
          {order.discount > 0 && (
            <div className="flex justify-between text-[#9EAD82]">
              <span>{order.couponCode ? `Cupón ${order.couponCode}` : "Descuento"}</span>
              <span>-{money(order.discount)}</span>
            </div>
          )}
          {order.paymentDiscount > 0 && (
            <div className="flex justify-between text-[#9EAD82]">
              <span>Descuento por transferencia</span>
              <span>-{money(order.paymentDiscount)}</span>
            </div>
          )}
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
            {order.offWeb ? "Anular venta" : "Cancelar pedido"}
          </button>
        )}

        {order.nextStatuses.length === 0 && (
          <p className="text-sm text-[#777F72]">
            Este pedido está cerrado: su estado ya no cambia.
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
  // Dashboard y Clientes enlazan a un pedido con ?q=CÓDIGO.
  const [params] = useSearchParams();
  const [query, setQuery] = useState(params.get("q") ?? "");
  const [expandedId, setExpandedId] = useState(null);
  const [registering, setRegistering] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Cada cambio de filtro o "Actualizar" suma 1 y vuelve a pedir la lista. Se piden todos
  // y se filtra acá: así el total sin cobrar no depende del filtro.
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    getOrders()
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
  }, [reloadKey]);

  const visible = useMemo(() => {
    const search = normalize(query.trim());
    return orders.filter(
      (o) =>
        (!filter || (filter === UNPAID ? isUnpaid(o) : o.status === filter)) &&
        normalize(`${o.code} ${o.customerName} ${o.customerEmail} ${o.customerPhone}`).includes(search),
    );
  }, [orders, filter, query]);

  const unpaid = orders.filter(isUnpaid);

  function reload(nextFilter = filter) {
    setLoading(true);
    setExpandedId(null);
    setFilter(nextFilter);
    setReloadKey((key) => key + 1);
  }

  function handleSaleSaved(sale) {
    setRegistering(false);
    setQuery("");
    reload("");
    setExpandedId(sale.id);
  }

  function handleChanged(updated) {
    setOrders((current) => current.map((order) => (order.id === updated.id ? updated : order)));
  }

  return (
    <div className="min-h-screen bg-[#101511] px-4 py-8 text-left text-[#F3EFE6] sm:px-8 sm:py-10">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm uppercase tracking-widest text-[#C7A15A]">
              Panel de Administración
            </p>
            <h1 className="mt-2 text-4xl font-bold">Pedidos</h1>
            <p className="mt-2 text-gray-400">
              Prepará, despachá y cerrá los pedidos. Las ventas por WhatsApp o en persona se cargan con “Registrar venta”.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => reload()}
              className="inline-flex items-center gap-2 rounded-lg border border-[#C7A15A]/30 px-4 py-2 text-sm font-semibold text-[#C7A15A] transition hover:bg-[#C7A15A]/10"
            >
              <RefreshCw size={16} />
              Actualizar
            </button>
            <button
              type="button"
              onClick={() => setRegistering(true)}
              className="inline-flex items-center gap-2 rounded-lg bg-[#C7A15A] px-4 py-2 text-sm font-bold text-[#101511] transition hover:bg-[#d6b36b]"
            >
              <Plus size={16} />
              Registrar venta
            </button>
          </div>
        </div>

        <label className="relative mb-4 block">
          <span className="sr-only">Buscar pedido</span>
          <Search size={16} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[#8d927f]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por código, nombre, email o teléfono"
            className="w-full rounded-lg border border-[#C7A15A]/20 bg-[#182018] py-2 pr-3 pl-9 text-sm outline-none focus:border-[#C7A15A]"
          />
        </label>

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

        {unpaid.length > 0 && (
          <p className="mb-6 text-sm text-amber-300">
            Falta cobrar{" "}
            <strong>{money(unpaid.reduce((sum, order) => sum + Number(order.total), 0))}</strong> en {unpaid.length}{" "}
            {unpaid.length === 1 ? "pedido" : "pedidos"}.
          </p>
        )}

        {error && (
          <p role="alert" className="mb-6 text-red-300">
            {error}
          </p>
        )}

        <div className="overflow-hidden rounded-2xl border border-[#C7A15A]/10 bg-[#182018]">
          {loading ? (
            <p className="p-8 text-center text-[#B8B3A7]">Cargando pedidos...</p>
          ) : visible.length === 0 ? (
            <p className="p-8 text-center text-[#B8B3A7]">
              {query.trim()
                ? "Ningún pedido coincide con la búsqueda."
                : filter === UNPAID
                  ? "No hay pedidos sin cobrar."
                  : `No hay pedidos${filter ? " en este estado" : ""}.`}
            </p>
          ) : (
            <ul>
              {visible.map((order) => {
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
                        {order.offWeb && <span className="block text-xs text-[#8F8A7F]">Fuera de la web</span>}
                      </span>
                      <span className="hidden text-sm text-[#B8B3A7] md:block">
                        {formatDate(order.createdAt)}
                      </span>
                      <span className="hidden font-semibold md:block">
                        {money(order.total)}
                        {isUnpaid(order) && (
                          <span className="block text-xs font-normal text-amber-300">Pago pendiente</span>
                        )}
                        {order.paymentAlert && (
                          <span className="block text-xs font-normal text-red-300">Revisar cobro</span>
                        )}
                      </span>
                      <span className="hidden md:block">
                        <StatusBadge status={order.status} />
                      </span>
                      {expanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                      <span className="col-span-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[#B8B3A7] md:hidden">
                        <StatusBadge status={order.status} />
                        <span>{order.customerName}</span>
                        {order.offWeb && <span className="text-[#8F8A7F]">Fuera de la web</span>}
                        <span className="font-semibold text-[#F3EFE6]">{money(order.total)}</span>
                        {isUnpaid(order) && (
                          <span className="text-amber-300">Pago pendiente</span>
                        )}
                        {order.paymentAlert && <span className="text-red-300">Revisar cobro</span>}
                      </span>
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

      <AdminModal isOpen={registering} title="Registrar venta" onClose={() => setRegistering(false)}>
        <SaleForm onSaved={handleSaleSaved} onCancel={() => setRegistering(false)} />
      </AdminModal>
    </div>
  );
}

export default AdminOrders;
