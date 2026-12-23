import { useStore } from "../context/StoreContext";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { CreditCard, Landmark, Nut, Truck, Store } from "lucide-react";
import Container from "../components/layout/Container";
import Button from "../components/ui/Button";
import { useCart } from "./useCart";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import {
  apiErrorMessage,
  cartToOrderItems,
  createMercadoPagoCheckout,
  createOrder,
} from "../services/orderService";
import { shippingCostFor } from "../services/shippingService";
import { useShipping } from "../context/ShippingContext";
import { getImageUrl } from "../utils/imageUrl";
import CouponField from "../components/cart/CouponField";

const shippingOptions = [
  {
    id: "montevideo",
    method: "MONTEVIDEO",
    title: "Envío Estándar Montevideo",
    icon: Truck,
  },
  {
    id: "canelones",
    method: "CANELONES",
    title: "Envío Estándar Canelones",
    icon: Truck,
  },
  {
    id: "interior",
    method: "INTERIOR",
    title: "Envío al Interior",
    icon: Truck,
  },
  {
    id: "pickup",
    method: "PICKUP",
    title: "Pick Up",
    icon: Store,
  },
];

function Checkout() {
  const navigate = useNavigate();
  const { cartItems, totalPrice, clearCart, refreshPrices } = useCart();
  const { user } = useAuth();
  const { rates, failed: ratesFailed, refresh: refreshRates } = useShipping();

  const { store, refresh: refreshStore } = useStore();

  // La app puede llevar horas abierta: al entrar se piden los datos vigentes.
  useEffect(() => {
    refreshRates();
    refreshStore();
    refreshPrices();
  }, [refreshRates, refreshStore, refreshPrices]);

  // Reintentar la misma compra manda el mismo id, para que no se cree dos veces.
  const attempt = useRef({ payload: null, id: null });

  const [customer, setCustomer] = useState({
    name: "",
    phone: "",
    address: "",
    city: "",
    email: "",
  });

  // Con sesión iniciada se completan nombre y email vacíos, también si la sesión termina de cargar después.
  const [prefilledFor, setPrefilledFor] = useState(null);
  if (user && prefilledFor !== user.id) {
    setPrefilledFor(user.id);
    setCustomer((current) => ({
      ...current,
      name: current.name || `${user.firstName} ${user.lastName}`,
      email: current.email || user.email,
    }));
  }
  const [shipping, setShipping] = useState(shippingOptions[0]);
  const [paymentMethod, setPaymentMethod] = useState("manual");
  const [submitting, setSubmitting] = useState(false);
  // Código del pedido mientras se va a Mercado Pago.
  const [redirecting, setRedirecting] = useState(null);
  const [submitError, setSubmitError] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  // Si cambió el carrito, el descuento calculado ya no vale: hay que aplicar el cupón de nuevo.
  const coupon = appliedCoupon?.subtotal === totalPrice ? appliedCoupon : null;

  // El pedido ya se creó y el navegador está yendo a Mercado Pago.
  if (redirecting) {
    return (
      <main className="min-h-screen bg-[#101511] pt-28 pb-20 text-[#F3EFE6]">
        <Container>
          <div className="mx-auto max-w-xl text-center" role="status">
            <CreditCard className="mx-auto text-[#C7A15A]" size={48} />
            <h1 className="mt-4 text-3xl font-bold">Te llevamos a Mercado Pago…</h1>
            <p className="mt-4 text-[#B8B3A7]">
              Tu pedido {redirecting} ya está registrado. Si no se abre en unos
              segundos, podés pagar desde{" "}
              <Link to={`/pedido/${redirecting}`} className="text-[#C7A15A] underline">
                la página del pedido
              </Link>
              .
            </p>
          </div>
        </Container>
      </main>
    );
  }

  if (cartItems.length === 0) {
    return (
      <main className="min-h-screen bg-[#101511] pt-28 pb-20 text-[#F3EFE6]">
        <Container>
          <div className="mx-auto max-w-xl text-center">
            <h1 className="text-4xl font-bold">Tu carrito está vacío</h1>

            <p className="mt-4 text-[#B8B3A7]">
              Agregá productos al carrito antes de finalizar la compra.
            </p>

            <Button href="/catalogo" className="mt-8">
              Ver catálogo
            </Button>
          </div>
        </Container>
      </main>
    );
  }

  const isPickup = shipping.method === "PICKUP";
  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email);
  const isPhoneValid = customer.phone.trim().length >= 8;

  // Para elegir envío y pago alcanza con los datos de contacto.
  const isContactComplete =
    customer.name.trim() && isPhoneValid && isEmailValid;

  // La dirección solo es obligatoria si no es retiro en local.
  const isAddressComplete =
    isPickup || (customer.address.trim() && customer.city.trim());

  const isCustomerComplete = isContactComplete && isAddressComplete;
  const canSubmit = isCustomerComplete && rates && !submitting;

  function handleCustomerChange(event) {
    const { name, value } = event.target;
    setCustomer((current) => ({ ...current, [name]: value }));
  }

  // null mientras no cargaron los costos: sin ellos no se puede confirmar.
  const shippingPrice = rates && shippingCostFor(rates, shipping.method, totalPrice);
  const freeShipping = rates && totalPrice >= rates.freeFrom;
  const transferPercent = store.transferDiscountPercent ?? 0;
  // Igual que el backend: sobre los productos ya con el cupón, sin el envío, en pesos enteros.
  const transferDiscount =
    paymentMethod === "manual" ? Math.round(((totalPrice - (coupon?.discount ?? 0)) * transferPercent) / 100) : 0;
  const finalTotal = totalPrice - (coupon?.discount ?? 0) - transferDiscount + (shippingPrice ?? 0);
  const priceLabel = (price) => (price === null ? "…" : price === 0 ? "Gratis" : `$${price}`);

  const inputClass =
    "rounded-lg border border-[#C7A15A]/20 bg-[#101511] px-4 py-3 outline-none focus:border-[#C7A15A]";

  // Checkout → Confirmación: el backend valida precios y stock y crea el pedido.
  async function handleSubmitOrder() {
    if (!canSubmit) return;

    setSubmitting(true);
    setSubmitError("");

    try {
      const payload = {
        customerName: customer.name,
        customerPhone: customer.phone,
        customerEmail: customer.email,
        shippingAddress: isPickup ? null : customer.address,
        shippingCity: isPickup ? null : customer.city,
        shippingMethod: shipping.method,
        shippingCost: shippingPrice,
        paymentMethod:
          paymentMethod === "mercadopago" ? "MERCADO_PAGO" : "BANK_TRANSFER",
        couponCode: coupon?.code ?? null,
        items: cartToOrderItems(cartItems),
        expectedTotal: finalTotal,
      };
      const key = JSON.stringify(payload);
      if (attempt.current.payload !== key) {
        attempt.current = { payload: key, id: crypto.randomUUID?.() ?? null };
      }
      const order = await createOrder({ ...payload, requestId: attempt.current.id });

      if (paymentMethod === "mercadopago") {
        // El pedido ya existe: se vacía el carrito y se va a pagar a Mercado Pago.
        // Si el link falla, el cliente puede reintentar desde la página del pedido.
        try {
          const url = await createMercadoPagoCheckout(order.code);
          setRedirecting(order.code);
          clearCart();
          window.location.assign(url);
        } catch (linkError) {
          clearCart();
          navigate(`/pedido/${order.code}`, {
            replace: true,
            state: {
              order,
              justCreated: true,
              paymentError: apiErrorMessage(linkError, "No pudimos abrir Mercado Pago."),
            },
          });
        }
        return;
      }

      navigate(`/pedido/${order.code}`, {
        replace: true,
        state: { order, justCreated: true },
      });
      clearCart();
    } catch (error) {
      // Si lo que cambió fue un precio, el envío o un descuento, el total queda al día para volver a confirmar.
      refreshRates();
      refreshStore();
      refreshPrices();
      setSubmitError(
        apiErrorMessage(
          error,
          "No pudimos confirmar tu pedido. Revisá tu conexión e intentá de nuevo.",
        ),
      );
      setSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#101511] pt-28 pb-20 text-[#F3EFE6]">
      <Container>
        <div className="mb-10 flex flex-col gap-6 md:flex-row md:items-center md:justify-center md:gap-10 lg:gap-20">
          <div>
            <span className="text-xs uppercase tracking-[0.35em] text-[#C7A15A]">
              Checkout
            </span>
            <h1 className="mt-3 text-4xl font-bold md:text-5xl">
              Finalización de compra
            </h1>
          </div>

          <Link
            to="/catalogo"
            className="inline-flex w-fit items-center rounded-full border border-[#C7A15A]/20 px-5 py-2 text-sm font-semibold text-[#B8B3A7] transition hover:border-[#C7A15A] hover:text-[#C7A15A]"
          >
            Seguir navegando
          </Link>
        </div>

        <div className="grid gap-12 lg:grid-cols-[1.1fr_0.9fr]">
          <section className="space-y-10">
            <div className="rounded-3xl border border-[#C7A15A]/10 bg-[#182018] p-8">
              <h2 className="text-2xl font-bold">Datos del cliente</h2>

              <div className="mt-6 grid gap-4 md:grid-cols-2">
                <input
                  name="name"
                  autoComplete="name"
                  aria-label="Nombre completo"
                  value={customer.name}
                  onChange={handleCustomerChange}
                  className={inputClass}
                  placeholder="Nombre completo"
                />
                <input
                  name="phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  aria-label="Teléfono"
                  value={customer.phone}
                  onChange={handleCustomerChange}
                  className={inputClass}
                  placeholder="Teléfono"
                />
                <input
                  name="address"
                  autoComplete="street-address"
                  aria-label="Dirección"
                  value={customer.address}
                  onChange={handleCustomerChange}
                  className={`${inputClass} md:col-span-2`}
                  placeholder={isPickup ? "Dirección (opcional para retiro)" : "Dirección"}
                />
                <input
                  name="city"
                  autoComplete="address-level2"
                  aria-label="Ciudad"
                  value={customer.city}
                  onChange={handleCustomerChange}
                  className={inputClass}
                  placeholder="Ciudad"
                />
                <input
                  name="email"
                  type="email"
                  autoComplete="email"
                  aria-label="Email"
                  value={customer.email}
                  onChange={handleCustomerChange}
                  className={inputClass}
                  placeholder="Email"
                />
              </div>
              {customer.email && !isEmailValid && (
                <p className="mt-3 text-sm text-red-400">
                  Ingresá un email válido.
                </p>
              )}
              {customer.phone && !isPhoneValid && (
                <p className="mt-3 text-sm text-red-400">
                  Ingresá un teléfono válido (al menos 8 caracteres).
                </p>
              )}
            </div>

            <div className="rounded-3xl border border-[#C7A15A]/10 bg-[#182018] p-8">
              <h2 className="text-2xl font-bold">Método de envío</h2>
              {!isContactComplete && (
                <p className="mt-4 rounded-xl border border-[#C7A15A]/10 bg-[#101511] p-4 text-sm text-[#B8B3A7]">
                  Completá nombre, teléfono y email para habilitar el método de envío y pago.
                </p>
              )}

              <div className="mt-6 space-y-3">
                {shippingOptions.map((option) => {
                  const Icon = option.icon;

                  return (
                    <button
                      key={option.id}
                      disabled={!isContactComplete}
                      onClick={() => setShipping(option)}
                      className={`flex w-full items-center justify-between rounded-xl border p-4 text-left transition ${
                        !isContactComplete
                          ? "cursor-not-allowed opacity-40"
                          : ""
                      } ${
                        shipping.id === option.id
                          ? "border-[#C7A15A] bg-[#C7A15A]/10"
                          : "border-[#C7A15A]/10 hover:border-[#C7A15A]/50"
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <Icon className="text-[#C7A15A]" size={22} />
                        <div>
                          <p className="font-semibold">{option.title}</p>
                          <p className="text-sm text-[#B8B3A7]">
                            {option.method === "PICKUP"
                              ? "Retiro coordinado"
                              : rates?.[`${option.method.toLowerCase()}Time`]}
                          </p>
                        </div>
                      </div>

                      <span className="font-bold">
                        {priceLabel(rates && shippingCostFor(rates, option.method, totalPrice))}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="rounded-3xl border border-[#C7A15A]/10 bg-[#182018] p-8">
              <h2 className="text-2xl font-bold">Pago</h2>

              <div className="mt-6 grid gap-3">
                <button
                  disabled={!isContactComplete}
                  onClick={() => setPaymentMethod("mercadopago")}
                  className={`flex items-center gap-4 rounded-xl border p-4 transition ${
                    !isContactComplete ? "cursor-not-allowed opacity-40" : ""
                  } ${
                    paymentMethod === "mercadopago"
                      ? "border-[#C7A15A] bg-[#C7A15A]/10"
                      : "border-[#C7A15A]/10 hover:border-[#C7A15A]/50"
                  }`}
                >
                  <CreditCard className="text-[#C7A15A]" />
                  Mercado Pago
                </button>

                <button
                  disabled={!isContactComplete}
                  onClick={() => setPaymentMethod("manual")}
                  className={`flex items-center gap-4 rounded-xl border p-4 transition ${
                    !isContactComplete ? "cursor-not-allowed opacity-40" : ""
                  } ${
                    paymentMethod === "manual"
                      ? "border-[#C7A15A] bg-[#C7A15A]/10"
                      : "border-[#C7A15A]/10 hover:border-[#C7A15A]/50"
                  }`}
                >
                  <Landmark className="text-[#C7A15A]" />
                  Transferencia bancaria
                  {transferPercent > 0 && (
                    <span className="ml-auto rounded-full bg-[#9EAD82]/15 px-3 py-1 text-sm font-semibold text-[#9EAD82]">
                      {transferPercent}% de descuento
                    </span>
                  )}
                </button>
              </div>
              {paymentMethod === "mercadopago" && (
                <div className="mt-6 rounded-xl bg-[#101511] p-5 text-[#B8B3A7]">
                  <p className="font-bold text-[#F3EFE6]">
                    Al confirmar el pedido te llevamos a Mercado Pago para pagar.
                  </p>
                  <p className="mt-2">
                    Podés pagar con tarjeta de crédito o débito, Abitab, Redpagos o
                    tu saldo de Mercado Pago. Al terminar volvés a esta tienda y
                    tu pedido queda marcado como pagado.
                  </p>
                </div>
              )}
              {paymentMethod === "manual" && (
                <div className="mt-6 rounded-xl bg-[#101511] p-5 text-[#B8B3A7]">
                  <p className="font-bold text-[#F3EFE6]">
                    Transferencia bancaria
                  </p>
                  <p className="mt-2">{store.transferAccount ?? "Te mostramos la cuenta al confirmar el pedido."}</p>
                  <p>
                    Una vez realizada la transferencia, enviar comprobante a
                    nuestro WhatsApp {store.whatsapp}.
                  </p>
                  <p>
                    Incluí el código de tu pedido en el mensaje. Posteriormente
                    procederemos con la entrega.
                  </p>
                </div>
              )}
            </div>
          </section>

          <aside className="self-start rounded-3xl border border-[#C7A15A]/10 bg-[#182018] p-8 lg:sticky lg:top-28">
            <h2 className="text-2xl font-bold">
              Resumen del pedido ({cartItems.length})
            </h2>

            <div className="mt-6 space-y-5">
              {cartItems.map((item) => {
                const image = getImageUrl(item.imageUrl);

                return (
                  <div key={item.cartItemId} className="flex gap-4">
                    {image ? (
                      <img loading="lazy"
                        src={image}
                        alt={item.name}
                        className="h-16 w-16 rounded-xl object-cover"
                      />
                    ) : (
                      <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-[#222B22] text-[#C7A15A]">
                        <Nut size={24} aria-hidden="true" />
                      </div>
                    )}

                    <div className="flex-1">
                      <p className="font-semibold">{item.name}</p>

                      <p className="text-sm text-[#B8B3A7]">x{item.quantity}</p>

                      {item.components?.length > 0 && (
                        <p className="text-xs text-[#777F72]">
                          {item.components
                            .map((c) => `${c.name} ${c.grams} g`)
                            .join(" · ")}
                        </p>
                      )}
                    </div>

                    <span className="font-bold">
                      ${item.price * item.quantity}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="mt-8 space-y-3 border-t border-[#C7A15A]/10 pt-6">
              <CouponField coupon={coupon} subtotal={totalPrice} email={customer.email} onChange={setAppliedCoupon} />

              <div className="flex justify-between pt-3 text-[#B8B3A7]">
                <span>Subtotal</span>
                <span>${totalPrice}</span>
              </div>

              {coupon && (
                <div className="flex justify-between text-[#9EAD82]">
                  <span>Descuento</span>
                  <span>-${coupon.discount}</span>
                </div>
              )}

              {transferDiscount > 0 && (
                <div className="flex justify-between text-[#9EAD82]">
                  <span>Descuento por transferencia ({transferPercent}%)</span>
                  <span>-${transferDiscount}</span>
                </div>
              )}

              <div className="flex justify-between text-[#B8B3A7]">
                <span>Envío</span>
                <span>{priceLabel(shippingPrice)}</span>
              </div>

              {rates && !isPickup && (
                <p className="text-sm text-[#9EAD82]">
                  {freeShipping
                    ? "Tu compra tiene envío gratis."
                    : `Sumá $${rates.freeFrom - totalPrice} más y el envío es gratis.`}
                </p>
              )}

              <div className="flex justify-between text-2xl font-bold">
                <span>Total</span>
                <span>${finalTotal}</span>
              </div>
            </div>

            {!isAddressComplete && isContactComplete && (
              <p className="mt-6 text-sm text-[#B8B3A7]">
                Completá dirección y ciudad para el envío, o elegí Pick Up.
              </p>
            )}

            {!rates && ratesFailed && (
              <p role="alert" className="mt-6 text-sm text-red-300">
                No pudimos cargar el costo de envío.{" "}
                <button type="button" onClick={refreshRates} className="font-semibold underline">
                  Reintentar
                </button>
              </p>
            )}

            {submitError && (
              <p
                role="alert"
                className="mt-6 rounded-xl border border-red-400/30 bg-red-400/10 p-4 text-sm text-red-300"
              >
                {submitError}
              </p>
            )}

            <button
              type="button"
              disabled={!canSubmit}
              onClick={handleSubmitOrder}
              className="mt-8 w-full rounded-lg bg-[#C7A15A] px-6 py-4 font-bold text-[#101511] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting
                ? "Confirmando pedido..."
                : paymentMethod === "mercadopago"
                  ? "Realizar pedido y pagar con Mercado Pago"
                  : "Realizar pedido"}
            </button>
            <p className="mt-3 text-center text-xs text-[#B8B3A7]">
              Al realizar el pedido aceptás los{" "}
              <Link to="/terminos" target="_blank" className="text-[#C7A15A] hover:underline">
                términos y políticas
              </Link>
              .
            </p>
          </aside>
        </div>
      </Container>
    </main>
  );
}

export default Checkout;
