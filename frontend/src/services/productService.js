import api, { API_BASE_URL } from "./api";

const API_URL = `${API_BASE_URL}/products`;

export async function getProducts() {
  const response = await fetch(API_URL);


  if (!response.ok) {
    throw new Error(`Error al obtener productos: ${response.status}`);
  }

  const data = await response.json();


  return data;
}

export async function getProductById(id) {
  const url = `${API_URL}/${id}`;


  const response = await fetch(url);


  const text = await response.text();


  if (!response.ok) {
    throw new Error(`Producto no encontrado: ${response.status}`);
  }

  return JSON.parse(text);
}
// --- Administración (requieren sesión de admin; el token lo agrega `api`) ---

/** Todos los productos, activos e inactivos. */
export const getAllProductsAdmin = async () => {
  const response = await api.get("/products");
  return response.data;
};

export const createProduct = async (product) => {
  const response = await api.post("/products", product);
  return response.data;
};

export const updateProduct = async (id, product) => {
  const response = await api.put(`/products/${id}`, product);
  return response.data;
};

export const updateProductStock = async (id, stock) => {
  const response = await api.patch(`/products/${id}/stock`, { stock });
  return response.data;
};

/** Desactiva el producto (deja de verse en la tienda); no lo borra. */
export const deactivateProduct = async (id) => {
  await api.delete(`/products/${id}`);
};

export const activateProduct = async (id) => {
  const response = await api.patch(`/products/${id}/activate`);
  return response.data;
};

/** Solo los productos visibles en la tienda. */
export const getActiveProducts = async () => {
  const response = await api.get("/products/active");
  return response.data;
};
