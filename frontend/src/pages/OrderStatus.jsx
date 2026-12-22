import { useStore } from "../context/StoreContext";
import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { CheckCircle, Circle, CreditCard, XCircle } from "lucide-react";
import Container from "../components/layout/Container";
import Button from "../components/ui/Button";
import {
  ORDER_STATUS,
  PAYMENT_LABELS,
  SHIPPING_LABELS,
  apiErrorMessage,
  confirmMercadoPagoPayment,
  createMercadoPagoCheckout,
  lifecycleSteps,
  trackOrder,
} from "../services/orderService";

function formatDate(value) {
  if (!value) return "";
  return new Date(value).toLocaleString("es-UY", {
    dateStyle: "short",
    timeStyle: "short",
  });
}

function money(value) {
  return `$${Number(value).toLocaleString("es-UY")}`;
}

/**
 * Aviso al volver de Mercado Pago. `status` es el que manda Mercado Pago en la URL
 * (approved, pending, in_process, rejected, null si el cliente volvió sin pagar);
 * lo que cuenta es `order.paid`, que el backend verificó con Mercado Pago.
 */
function paymentNotice(status, order) {
  if (order.paid) {
    return { tone: "ok", text: "¡Pago aprobado! Ya estamos preparando tu pedido." };
  }
  if (status === "approved") {
    return {
      tone: "info",
      text: "Mercado Pago aprobó tu pago y lo estamos confirmando. En unos minutos se va a ver como pagado.",
    };
  }
  if (status === "pending" || status === "in_process") {
    return {
      tone: "info",
      text: "Tu pago está en proceso. Cuando Mercado Pago lo acredite, el pedido se marca como pagado.",
    };
  }
  return { tone: "error", text: "El pago no se completó. Podés intentarlo de nuevo cuando quieras." };
}

const NOTICE_STYLES = {
  ok: "border-emerald-400/30 bg-emerald-400/10 text-emerald-200",
  info: "border-[#C7A15A]/30 bg-[#C7A15A]/10 text-[#F3EFE6]",
  error: "border-red-400/30 bg-red-400/10 text-red-200",
};

/** Abre el pago de Mercado Pago del pedido. */
function MercadoPagoButton({ code, initialError }) {
  const [state, setState] = useState({ loading: false, error: initialError ?? "" });

  async function pay() {
    setState({ loading: true, error: "" });
    try {
      window.location.assign(await createMercadoPagoCheckout(code));
    } catch (err) {
      setState({ loading: false, error: apiErrorMessage(err, "No pudimos abrir Mercado Pago.") });
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={pay}
        disabled={state.loading}
        className="mt-4 inline-flex w-full items-center justify-center gap-3 rounded-lg bg-[#009EE3] px-6 py-3 font-bold text-white transition hover:bg-[#008ACB] disabled:cursor-wait disabled:opacity-70 sm:w-auto"
      >
        <CreditCard size={20} />
        {state.loading ? "Abriendo Mercado Pago..." : "Pagar con Mercado Pago"}
      </button>
      {state.error && (
        <p role="alert" className="mt-3 text-sm text-red-300">
          {state.error}
        </p>
      )}
    </div>
  );
}

function OrderLookup() {
  const navigate = useNavigate();
  const [code, setCode] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    const trimmed = code.trim().toUpperCase();
    if (trimmed) navigate(`/pedido/${trimmed}`);
  }

  return (
    <div className="mx-auto max-w-xl rounded-3xl border border-[#C7A15A]/10 bg-[#182018] p-10 text-center">
      <span className="text-xs uppercase tracking-[0.35em] text-[#C7A15A]">
        Seguimiento
      </span>
      <h1 className="mt-4 text-3xl font-bold">Seguí tu pedido</h1>
      <p className="mt-4 text-[#B8B3A7]">
        Ingresá el código que recibiste al confirmar tu compra.
      </p>

      <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-3 sm:flex-row">
        <input
          value={code}
          onChange={(event) => setCode(event.target.value)}
          placeholder="EG-XXXXXXXX"
          aria-label="Código de pedido"
          className="flex-1 rounded-lg border border-[#C7A15A]/20 bg-[#101511] px-4 py-3 uppercase outline-none focus:border-[#C7A15A]"
        />
        <button
          type="submit"
          className="rounded-lg bg-[#C7A15A] px-6 py-3 font-bold text-[#101511] transition hover:opacity-90"
        >
          Buscar
        </button>
      </form>
    </div>
  );
}

function Timeline({ order }) {
  const cancelled = order.status === "CANCELLED";
  const steps = lifecycleSteps(order.shippingMethod);
  const reachedAt = Object.fromEntries(
    order.statusHistory.map((change) => [change.status, change.changedAt]),
  );
  const currentIndex = steps.indexOf(order.status);

  return (
    <ol className="space-y-5">
      {steps.map((step, index) => {
        const done = reachedAt[step] && (cancelled || index <= currentIndex);
        const current = !cancelled && index === currentIndex;

        return (
          <li key={step} className="flex gap-4">
            {done ? (
              <CheckCircle
                className={current ? "text-[#C7A15A]" : "text-[#C7A15A]/60"}
                size={24}
              />
            ) : (
              <Circle className="text-[#3A443A]" size={24} />
            )}
            <div>
              <p
                className={`font-semibold ${
                  done ? "text-[#F3EFE6]" : "text-[#777F72]"
                }`}
              >
                {ORDER_STATUS[step].label}
                {current && (
                  <span className="ml-2 rounded-full bg-[#C7A15A]/15 px-2 py-0.5 text-xs text-[#C7A15A]">
                    Estado actual
                  </span>
                )}
              </p>
              <p className="text-sm text-[#B8B3A7]">
                {done ? formatDate(reachedAt[step]) : ORDER_STATUS[step].description}
              </p>
            </div>
          </li>
        );
      })}

      {cancelled && (
        <li className="flex gap-4">
          <XCircle className="text-red-400" size={24} />
          <div>
            <p className="font-semibold text-red-300">Cancelado</p>
            <p className="text-sm text-[#B8B3A7]">
              {formatDate(reachedAt.CANCELLED)}
            </p>
          </div>
        </li>
      )}
    </ol>
  );
}

function OrderStatus() {
  const { store, refresh: refreshStore } = useStore();

  // La app puede llevar horas abierta: la cuenta para transferir tiene que ser la vigente.
  useEffect(() => {
    refreshStore();
  }, [refreshStore]);

  const { code } = useParams();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const justCreated = Boolean(location.state?.justCreated);
  const paymentError = location.state?.paymentError;

  // Al volver de Mercado Pago la URL trae ?payment_id=...&status=... (o collection_*).
  const returnPaymentId = searchParams.get("payment_id") ?? searchParams.get("collection_id");
  const returnStatus = searchParams.get("status") ?? searchParams.get("collection_status");
  const returnedFromMercadoPago = returnStatus !== null || returnPaymentId !== null;

  // Pedido recién creado que llega desde el checkout. Sin código (/pedido) no hay
  // nada que precargar: comparar undefined === undefined daría true.
  const stateOrder = location.state?.order;
  const initialOrder = code && stateOrder?.code === code ? stateOrder : null;

  // Resultado de la última búsqueda: { code, order, error, paymentStatus }.
  const [result, setResult] = useState(() =>
    initialOrder && !returnedFromMercadoPago ? { code, order: initialOrder, error: "" } : null,
  );

  useEffect(() => {
    if (!code || result?.code === code) return;

    let cancelled = false;

    // Volviendo de Mercado Pago: el backend verifica el pago antes de devolver el pedido.
    const request =
      returnedFromMercadoPago && returnPaymentId && returnPaymentId !== "null"
        ? // Si la verificación falla (p. ej. Mercado Pago no responde), se muestra el pedido igual.
          confirmMercadoPagoPayment(code, returnPaymentId).catch(() => trackOrder(code))
        : trackOrder(code).then((data) =>
            // Pedido con Mercado Pago sin pagar: se pregunta a Mercado Pago si ya hay un pago
            // aprobado (el cliente pudo pagar sin volver a la tienda).
            data.paymentMethod === "MERCADO_PAGO" && !data.paid && data.status !== "CANCELLED"
              ? confirmMercadoPagoPayment(code).catch(() => data)
              : data,
          );

    request
      .then((data) => {
        if (cancelled) return;
        setResult({
          code,
          order: data,
          error: "",
          paymentStatus: returnedFromMercadoPago ? returnStatus ?? "null" : undefined,
        });
        // Se limpia la URL para que recargar no repita la verificación.
        if (returnedFromMercadoPago) setSearchParams({}, { replace: true });
      })
      .catch((err) => {
        if (!cancelled) {
          setResult({
            code,
            order: null,
            error: apiErrorMessage(err, "No pudimos cargar el pedido."),
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [code, result?.code, returnedFromMercadoPago, returnPaymentId, returnStatus, setSearchParams]);

  const loading = Boolean(code) && result?.code !== code;
  const order = loading ? null : result?.order;
  const error = loading ? "" : result?.error;

  let content;

  if (!code) {
    content = <OrderLookup />;
  } else if (loading) {
    content = <p className="text-center text-[#B8B3A7]">Cargando pedido...</p>;
  } else if (error || !order) {
    content = (
      <div className="mx-auto max-w-xl text-center">
        <p className="text-xl font-semibold">{error || "Pedido no encontrado"}</p>
        <Link
          to="/pedido"
          className="mt-6 inline-block text-[#C7A15A] underline-offset-4 hover:underline"
        >
          Buscar otro código
        </Link>
      </div>
    );
  } else {
    const notice = result.paymentStatus !== undefined ? paymentNotice(result.paymentStatus, order) : null;
    const whatsappText = encodeURIComponent(
      `Hola! Mi pedido es ${order.code} (total ${money(order.total)}).` +
        (order.paymentMethod === "BANK_TRANSFER"
          ? " Les envío el comprobante de la transferencia."
          : " Tengo una consulta sobre el pago con Mercado Pago."),
    );

    content = (
      <div className="mx-auto grid max-w-5xl gap-8 lg:grid-cols-[1fr_0.9fr]">
        <section className="rounded-3xl border border-[#C7A15A]/10 bg-[#182018] p-8">
          {notice && (
            <p role="status" className={`mb-8 rounded-2xl border p-4 font-semibold ${NOTICE_STYLES[notice.tone]}`}>
              {notice.text}
            </p>
          )}

          {justCreated && (
            <div className="mb-8">
              <CheckCircle className="text-[#C7A15A]" size={48} />
              <h1 className="mt-4 text-3xl font-bold">¡Recibimos tu pedido!</h1>
              <p className="mt-3 text-[#B8B3A7]">
                Guardá este código para seguir tu pedido cuando quieras.
              </p>
            </div>
          )}

          <span className="text-xs uppercase tracking-[0.35em] text-[#C7A15A]">
            Pedido
          </span>
          <p className="mt-2 font-mono text-3xl font-bold tracking-wider">
            {order.code}
          </p>
          <p className="mt-1 text-sm text-[#B8B3A7]">
            Realizado el {formatDate(order.createdAt)}
          </p>

          <div className="mt-8">
            <Timeline order={order} />
          </div>

          {!order.paid && !order.offWeb && order.status !== "CANCELLED" && (
            <div className="mt-8 rounded-2xl bg-[#101511] p-5 text-sm text-[#B8B3A7]">
              <p className="font-semibold text-[#F3EFE6]">Pago pendiente</p>
              {order.paymentMethod === "BANK_TRANSFER" ? (
                <>
                  <p className="mt-2">
                    {store.transferAccount
                      ? `Transferí a ${store.transferAccount}, y envianos el comprobante por WhatsApp con tu código de pedido.`
                      : "Escribinos por WhatsApp con tu código de pedido y te pasamos la cuenta para transferir."}
                  </p>
                  <Button
                    variant="whatsapp"
                    href={`${store.whatsappUrl}?text=${whatsappText}`}
                    target="_blank"
                    className="mt-4"
                  >
                    Escribir por WhatsApp
                  </Button>
                </>
              ) : (
                <>
                  <p className="mt-2">
                    Pagá con tarjeta, Abitab, Redpagos o saldo de Mercado Pago. Cuando se
                    acredite, el pedido se marca como pagado.
                  </p>
                  <MercadoPagoButton code={order.code} initialError={paymentError} />
                  <a
                    href={`${store.whatsappUrl}?text=${whatsappText}`}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-4 block text-sm text-[#C7A15A] underline-offset-4 hover:underline"
                  >
                    ¿Problemas con el pago? Escribinos por WhatsApp
                  </a>
                </>
              )}
            </div>
          )}
        </section>

        <aside className="self-start rounded-3xl border border-[#C7A15A]/10 bg-[#182018] p-8">
          <h2 className="text-2xl font-bold">Resumen</h2>

          <ul className="mt-6 space-y-4">
            {order.items.map((item, index) => (
              <li key={index} className="flex justify-between gap-4">
                <div>
                  <p className="font-semibold">{item.name}</p>
                  {item.components.length > 0 && (
                    <p className="text-xs text-[#777F72]">
                      {item.components
                        .map((c) => `${c.name} ${c.grams} g`)
                        .join(" · ")}
                    </p>
                  )}
                  <p className="text-sm text-[#B8B3A7]">x{item.quantity}</p>
                </div>
                <span className="font-bold">{money(item.subtotal)}</span>
              </li>
            ))}
          </ul>

          <div className="mt-6 space-y-2 border-t border-[#C7A15A]/10 pt-5 text-[#B8B3A7]">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>{money(order.subtotal)}</span>
            </div>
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
              <span>{SHIPPING_LABELS[order.shippingMethod]}</span>
              <span>
                {Number(order.shippingCost) === 0 ? "Gratis" : money(order.shippingCost)}
              </span>
            </div>
            <div className="flex justify-between text-xl font-bold text-[#F3EFE6]">
              <span>Total</span>
              <span>{money(order.total)}</span>
            </div>
            <p className="pt-2 text-sm">
              Pago: {PAYMENT_LABELS[order.paymentMethod]}
              {order.paid ? " · Pagado" : " · Pendiente"}
            </p>
          </div>

          <Button href="/catalogo" variant="secondary" className="mt-8 w-full">
            Seguir comprando
          </Button>
        </aside>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#101511] pt-28 pb-20 text-[#F3EFE6]">
      <Container>{content}</Container>
    </main>
  );
}

export default OrderStatus;
