import { useState } from "react";
import { Link } from "react-router-dom";
import { CreditCard, Landmark, Truck, Store } from "lucide-react";
import Container from "../components/layout/Container";
import Button from "../components/ui/Button";
import { useCart } from "../pages/CartContext";
import { useNavigate } from "react-router-dom";
const images = import.meta.glob("../assets/*", {
  eager: true,
  query: "?url",
  import: "default",
});

function getImageUrl(imageUrl) {
  if (!imageUrl) return null;

  if (imageUrl.startsWith("http")) {
    return imageUrl;
  }

  const fileName = imageUrl.split("/").pop();

  const imageKey = Object.keys(images).find(
    (key) => key.split("/").pop() === fileName,
  );

  return imageKey ? images[imageKey] : null;
}
const shippingOptions = [
  {
    id: "montevideo",
    title: "Envío Estándar Montevideo",
    time: "48 horas",
    price: 170,
    icon: Truck,
  },
  {
    id: "canelones",
    title: "Envío Estándar Canelones",
    time: "48 horas",
    price: 220,
    icon: Truck,
  },
  {
    id: "interior",
    title: "Envío al Interior",
    time: "De 2 a 4 días hábiles",
    price: 235,
    icon: Truck,
  },
  {
    id: "pickup",
    title: "Pick Up",
    time: "Retiro coordinado",
    price: 0,
    icon: Store,
  },
];

function Checkout() {
  const navigate = useNavigate();
  const { cartItems, totalPrice, clearCart } = useCart();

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
  const [customer, setCustomer] = useState({
    name: "",
    phone: "",
    address: "",
    city: "",
    email: "",
  });
  const [shipping, setShipping] = useState(shippingOptions[0]);
  const [paymentMethod, setPaymentMethod] = useState("manual");

  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email);
  const isPhoneValid = customer.phone.trim().length >= 8;

  const isCustomerComplete =
    customer.name.trim() &&
    isPhoneValid &&
    customer.address.trim() &&
    customer.city.trim() &&
    isEmailValid;

  function handleCustomerChange(event) {
    const { name, value } = event.target;
    setCustomer((current) => ({ ...current, [name]: value }));
  }

  const finalTotal = totalPrice + shipping.price;

  const inputClass =
    "rounded-lg border border-[#C7A15A]/20 bg-[#101511] px-4 py-3 outline-none focus:border-[#C7A15A]";

  const whatsappMessage = encodeURIComponent(
    `Hola! Quiero realizar este pedido:\n\n${cartItems
      .map(
        (item) =>
          `• ${item.name} x${item.quantity} - $${item.price * item.quantity}`,
      )
      .join("\n")}\n\nDatos:\n${customer.name}\n${customer.phone}\n${
      customer.address
    }, ${customer.city}\n${customer.email}\n\nEnvío: ${
      shipping.title
    } - $${shipping.price}\nPago: ${
      paymentMethod === "mercadopago"
        ? "Mercado Pago"
        : "Transferencia bancaria"
    }\nTotal: $${finalTotal}`,
  );
  function handleManualCheckout() {
    window.open(`https://wa.me/59895826290?text=${whatsappMessage}`, "_blank");

    navigate("/pedido-confirmado", {
      state: {
        paymentMethod,
        shipping: {
          id: shipping.id,
          title: shipping.title,
          price: shipping.price,
          time: shipping.time,
        },
        total: finalTotal,
      },
    });

    setTimeout(() => {
      clearCart();
    }, 300);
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
                  value={customer.name}
                  onChange={handleCustomerChange}
                  className={inputClass}
                  placeholder="Nombre completo"
                />
                <input
                  name="phone"
                  value={customer.phone}
                  onChange={handleCustomerChange}
                  className={inputClass}
                  placeholder="Teléfono"
                />
                <input
                  name="address"
                  value={customer.address}
                  onChange={handleCustomerChange}
                  className={`${inputClass} md:col-span-2`}
                  placeholder="Dirección"
                />
                <input
                  name="city"
                  value={customer.city}
                  onChange={handleCustomerChange}
                  className={inputClass}
                  placeholder="Ciudad"
                />
                <input
                  name="email"
                  value={customer.email}
                  onChange={handleCustomerChange}
                  className={inputClass}
                  placeholder="Email"
                />
              </div>
              {customer.email && !isEmailValid && (
                <p className="text-sm text-red-400">
                  <br />
                  Ingresá un email válido.
                </p>
              )}
              {customer.phone && !isPhoneValid && (
                <p className="text-sm text-red-400">
                  <br />
                  Ingresá un teléfono válido (al menos 8 caracteres).
                </p>
              )}
            </div>

            <div className="rounded-3xl border border-[#C7A15A]/10 bg-[#182018] p-8">
              <h2 className="text-2xl font-bold">Método de envío</h2>
              <br />
              {!isCustomerComplete && (
                <p className="mt-4 rounded-xl border border-[#C7A15A]/10 bg-[#101511] p-4 text-sm text-[#B8B3A7]">
                  Completá tus datos para habilitar el método de envío y pago.
                </p>
              )}

              <div className="mt-6 space-y-3">
                {shippingOptions.map((option) => {
                  const Icon = option.icon;

                  return (
                    <button
                      key={option.id}
                      disabled={!isCustomerComplete}
                      onClick={() => setShipping(option)}
                      className={`flex w-full items-center justify-between rounded-xl border p-4 text-left transition ${
                        !isCustomerComplete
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
                            {option.time}
                          </p>
                        </div>
                      </div>

                      <span className="font-bold">
                        {option.price === 0 ? "Gratis" : `$${option.price}`}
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
                  disabled={!isCustomerComplete}
                  onClick={() => setPaymentMethod("mercadopago")}
                  className={`flex items-center gap-4 rounded-xl border p-4 transition ${
                    !isCustomerComplete ? "cursor-not-allowed opacity-40" : ""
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
                  disabled={!isCustomerComplete}
                  onClick={() => setPaymentMethod("manual")}
                  className={`flex items-center gap-4 rounded-xl border p-4 transition ${
                    !isCustomerComplete ? "cursor-not-allowed opacity-40" : ""
                  } ${
                    paymentMethod === "manual"
                      ? "border-[#C7A15A] bg-[#C7A15A]/10"
                      : "border-[#C7A15A]/10 hover:border-[#C7A15A]/50"
                  }`}
                >
                  <Landmark className="text-[#C7A15A]" />
                  Transferencia bancaria
                </button>
              </div>
              {paymentMethod === "mercadopago" && (
                <div className="mt-6 rounded-xl bg-[#101511] p-5 text-[#B8B3A7]">
                  <p className="font-bold text-[#F3EFE6]">
                    Después de realizar el pedido, se te redireccionará a
                    MercadoPago para completar el pago.
                  </p>
                </div>
              )}
              {paymentMethod === "manual" && (
                <div className="mt-6 rounded-xl bg-[#101511] p-5 text-[#B8B3A7]">
                  <p className="font-bold text-[#F3EFE6]">
                    Transferencia bancaria
                  </p>
                  <p className="mt-2">Banco Itaú</p>
                  <p> N° de Cuenta Pesos 5156915 CAJA DE AHORRO</p>
                  <p>
                    Una vez realizada la transferencia, enviar comprobante a
                    nuestro Whatsapp 095826290.
                  </p>
                  <p>
                    Posteriormente procederemos con la entrega de su pedido.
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
                      <img
                        src={image}
                        alt={item.name}
                        className="h-16 w-16 rounded-xl object-cover"
                      />
                    ) : (
                      <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-[#222B22] text-xs text-gray-500">
                        Sin imagen
                      </div>
                    )}

                    <div className="flex-1">
                      <p className="font-semibold">{item.name}</p>

                      <p className="text-sm text-[#B8B3A7]">x{item.quantity}</p>
                    </div>

                    <span className="font-bold">
                      ${item.price * item.quantity}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="mt-8 space-y-3 border-t border-[#C7A15A]/10 pt-6">
              <div className="flex justify-between text-[#B8B3A7]">
                <span>Subtotal</span>
                <span>${totalPrice}</span>
              </div>

              <div className="flex justify-between text-[#B8B3A7]">
                <span>Envío</span>
                <span>
                  {shipping.price === 0 ? "Gratis" : `$${shipping.price}`}
                </span>
              </div>

              <div className="flex justify-between text-2xl font-bold">
                <span>Total</span>
                <span>${finalTotal}</span>
              </div>
            </div>

            {paymentMethod === "mercadopago" ? (
              <Button
                disabled={!isCustomerComplete}
                className="mt-8 w-full py-4"
              >
                Realizar pedido y pagar con Mercado Pago
              </Button>
            ) : (
              <button
                type="button"
                disabled={!isCustomerComplete}
                onClick={handleManualCheckout}
                className="mt-8 w-full rounded-lg bg-[#C7A15A] px-6 py-4 font-bold text-[#101511] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Realizar pedido
              </button>
            )}
          </aside>
        </div>
      </Container>
    </main>
  );
}

export default Checkout;
