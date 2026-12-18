import api from "./api";

/** Descuento en pesos que da un cupón para una compra; falla con el motivo si no se puede usar. */
export const checkCoupon = async (code, subtotal, email) => {
  const response = await api.post("/coupons/check", { code, subtotal, email });
  return response.data.discount;
};

// ----- Admin -----

export const getCoupons = async () => {
  const response = await api.get("/coupons");
  return response.data;
};

/** Crea el cupón, o lo actualiza si tiene id. */
export const saveCoupon = async (coupon) => {
  const response = coupon.id
    ? await api.put(`/coupons/${coupon.id}`, coupon)
    : await api.post("/coupons", coupon);
  return response.data;
};

export const deleteCoupon = async (id) => {
  await api.delete(`/coupons/${id}`);
};
