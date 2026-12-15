import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { CheckCircle, Circle, XCircle } from "lucide-react";
import Container from "../components/layout/Container";
import Button from "../components/ui/Button";
import {
  ORDER_STATUS,
  PAYMENT_LABELS,
  SHIPPING_LABELS,
  apiErrorMessage,
  lifecycleSteps,
  trackOrder,
} from "../services/orderService";

const WHATSAPP_NUMBER = "59895826290";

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
  const { code } = useParams();
  const location = useLocation();
  const justCreated = Boolean(location.state?.justCreated);

  // Pedido recién creado que llega desde el checkout. Sin código (/pedido) no hay
  // nada que precargar: comparar undefined === undefined daría true.
  const stateOrder = location.state?.order;
  const initialOrder = code && stateOrder?.code === code ? stateOrder : null;

  // Resultado de la última búsqueda: { code, order, error }.
  const [result, setResult] = useState(() =>
    initialOrder ? { code, order: initialOrder, error: "" } : null,
  );

  useEffect(() => {
    if (!code || result?.code === code) return;

    let cancelled = false;

    trackOrder(code)
      .then((data) => {
        if (!cancelled) setResult({ code, order: data, error: "" });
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
  }, [code, result?.code]);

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
    const whatsappText = encodeURIComponent(
      `Hola! Mi pedido es ${order.code} (total ${money(order.total)}).` +
        (order.paymentMethod === "BANK_TRANSFER"
          ? " Les envío el comprobante de la transferencia."
          : " Quisiera el link de pago de Mercado Pago."),
    );

    content = (
      <div className="mx-auto grid max-w-5xl gap-8 lg:grid-cols-[1fr_0.9fr]">
        <section className="rounded-3xl border border-[#C7A15A]/10 bg-[#182018] p-8">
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

          {!order.paid && order.status !== "CANCELLED" && (
            <div className="mt-8 rounded-2xl bg-[#101511] p-5 text-sm text-[#B8B3A7]">
              <p className="font-semibold text-[#F3EFE6]">Pago pendiente</p>
              <p className="mt-2">
                {order.paymentMethod === "BANK_TRANSFER"
                  ? "Transferí a Banco Itaú, caja de ahorro en pesos N° 5156915, y envianos el comprobante por WhatsApp con tu código de pedido."
                  : "Te enviaremos el link de pago de Mercado Pago por WhatsApp."}
              </p>
              <Button
                variant="whatsapp"
                href={`https://wa.me/${WHATSAPP_NUMBER}?text=${whatsappText}`}
                target="_blank"
                className="mt-4"
              >
                Escribir por WhatsApp
              </Button>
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
