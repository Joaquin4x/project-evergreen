import api from "./api";

// Etiquetas y orden del ciclo de vida del pedido (coinciden con OrderStatus del backend).
export const ORDER_STATUS = {
  CONFIRMED: { label: "Confirmado", description: "Validamos tu pedido, los precios y el stock." },
  PREPARING: { label: "En preparación", description: "Estamos preparando tus productos." },
  READY: { label: "Listo para entregar", description: "Tu pedido está listo, esperando retiro o envío." },
  IN_TRANSIT: { label: "En camino", description: "Tu pedido salió hacia tu dirección." },
  COMPLETED: { label: "Finalizado", description: "Tu pedido fue entregado." },
  CANCELLED: { label: "Cancelado", description: "El pedido fue cancelado." },
};

/** Colores de cada estado en el panel de admin. */
export const ORDER_STATUS_STYLES = {
  CONFIRMED: "bg-sky-400/15 text-sky-300",
  PREPARING: "bg-amber-400/15 text-amber-300",
  READY: "bg-violet-400/15 text-violet-300",
  IN_TRANSIT: "bg-indigo-400/15 text-indigo-300",
  COMPLETED: "bg-emerald-400/15 text-emerald-300",
  CANCELLED: "bg-red-400/15 text-red-300",
};

/** Costo de envío por método; el backend (ShippingMethod) cobra estos mismos valores. */
export const SHIPPING_COSTS = {
  MONTEVIDEO: 170,
  CANELONES: 220,
  INTERIOR: 235,
  PICKUP: 0,
};

/** Subtotal desde el que el envío es gratis (todo Uruguay); igual que ShippingMethod.FREE_SHIPPING_FROM. */
export const FREE_SHIPPING_FROM = 2500;

/** Costo de envío para ese método y subtotal de productos. */
export function shippingCostFor(method, subtotal) {
  return subtotal >= FREE_SHIPPING_FROM ? 0 : SHIPPING_COSTS[method];
}

export const SHIPPING_LABELS = {
  MONTEVIDEO: "Envío Estándar Montevideo",
  CANELONES: "Envío Estándar Canelones",
  INTERIOR: "Envío al Interior",
  PICKUP: "Pick Up",
};

export const PAYMENT_LABELS = {
  BANK_TRANSFER: "Transferencia bancaria",
  MERCADO_PAGO: "Mercado Pago",
  CASH: "Efectivo",
};

/** Pasos que ve el cliente; el retiro en local no pasa por "En camino". */
export function lifecycleSteps(shippingMethod) {
  const steps = ["CONFIRMED", "PREPARING", "READY", "IN_TRANSIT", "COMPLETED"];
  return shippingMethod === "PICKUP" ? steps.filter((s) => s !== "IN_TRANSIT") : steps;
}

/** Convierte el carrito en las líneas que espera POST /api/orders. */
export function cartToOrderItems(cartItems) {
  return cartItems.map((item) =>
    item.type === "mix"
      ? {
          quantity: item.quantity,
          components: item.components.map(({ productId, grams }) => ({ productId, grams })),
        }
      : {
          productId: item.id,
          quantity: item.quantity,
          ...(item.grams ? { grams: item.grams } : {}),
          ...(item.salted === true || item.salted === false ? { salted: item.salted } : {}),
        },
  );
}

/** Mensaje legible de un error de la API. */
export function apiErrorMessage(error, fallback = "Ocurrió un error. Intentá de nuevo.") {
  return error?.response?.data?.message || fallback;
}

export const createOrder = async (order) => {
  const response = await api.post("/orders", order);
  return response.data;
};

export const trackOrder = async (code) => {
  const response = await api.get(`/orders/track/${encodeURIComponent(code)}`);
  return response.data;
};

// ----- Admin -----

export const getOrders = async (status) => {
  const response = await api.get("/orders", { params: status ? { status } : {} });
  return response.data;
};

/** Venta hecha fuera de la web (WhatsApp, en persona). */
export const registerSale = async (sale) => {
  const response = await api.post("/orders/sales", sale);
  return response.data;
};

export const updateOrderStatus = async (id, status, note, refund = false) => {
  const response = await api.patch(`/orders/${id}/status`, { status, note, refund });
  return response.data;
};

export const updateOrderPayment = async (id, paid) => {
  const response = await api.patch(`/orders/${id}/payment`, { paid });
  return response.data;
};

// ----- Mercado Pago -----

/** Link de pago de Mercado Pago para un pedido sin pagar. Devuelve la URL a la que ir. */
export const createMercadoPagoCheckout = async (code) => {
  const response = await api.post(`/orders/track/${encodeURIComponent(code)}/mercadopago`);
  return response.data.url;
};

/**
 * El backend verifica en Mercado Pago si el pedido se pagó y devuelve el pedido actualizado.
 * `paymentId` viene en la URL al volver de Mercado Pago; sin él se buscan los pagos del pedido.
 */
export const confirmMercadoPagoPayment = async (code, paymentId = null) => {
  const response = await api.post(
    `/orders/track/${encodeURIComponent(code)}/mercadopago/confirm`,
    { paymentId },
  );
  return response.data;
};
