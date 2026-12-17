import api from "./api";

export const register = async (data) => {
  const response = await api.post("/auth/register", data);
  return response.data;
};

export const getMyOrders = async () => {
  const response = await api.get("/me/orders");
  return response.data;
};

export const getMyMixes = async () => {
  const response = await api.get("/me/mixes");
  return response.data;
};

export const saveMyMix = async (name, components) => {
  const response = await api.post("/me/mixes", { name, components });
  return response.data;
};

export const deleteMyMix = async (id) => {
  await api.delete(`/me/mixes/${id}`);
};
