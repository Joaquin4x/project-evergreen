import api from "./api";

/** Costos de envío: { montevideo, canelones, interior, freeFrom } y los tiempos de entrega (montevideoTime…). */
export const getShippingRates = async () => {
  const response = await api.get("/shipping");
  return response.data;
};

/** Solo admin. */
export const saveShippingRates = async (rates) => {
  const response = await api.put("/shipping", rates);
  return response.data;
};

/** Costo para ese método y subtotal de productos; el backend (ShippingRates) hace la misma cuenta. */
export function shippingCostFor(rates, method, subtotal) {
  if (method === "PICKUP" || subtotal >= rates.freeFrom) return 0;
  return rates[method.toLowerCase()];
}
