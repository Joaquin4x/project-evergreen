import api from "./api";

/** Datos del negocio: { whatsapp, whatsappUrl, email, instagram, transferAccount }. */
export const getStoreInfo = async () => {
  const response = await api.get("/store");
  return response.data;
};

/** Solo admin. */
export const saveStoreInfo = async (info) => {
  const response = await api.put("/store", info);
  return response.data;
};
