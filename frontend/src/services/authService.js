import api from "./api";

export const login = async (email, password) => {
  const response = await api.post("/auth/login", { email, password });
  return response.data;
};

export const forgotPassword = async (email) => {
  await api.post("/auth/forgot-password", { email });
};

export const resetPassword = async (token, password) => {
  await api.post("/auth/reset-password", { token, password });
};

export const getMe = async () => {
  const response = await api.get("/auth/me");
  return response.data;
};
