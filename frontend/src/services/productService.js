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

/** Últimos cambios de stock del producto, del más nuevo al más viejo. */
export const getStockMovements = async (productId) => {
  const response = await api.get("/stock-movements", { params: { productId } });
  return response.data;
};

/** `expectedStock`: el que se veía al editar; si ya no es ese, el backend no lo pisa. */
export const updateProductStock = async (id, stock, expectedStock) => {
  const response = await api.patch(`/products/${id}/stock`, { stock, expectedStock });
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

/** Productos destacados para la home (activos y marcados desde el panel). */
export const getFeaturedProducts = async () => {
  const response = await api.get("/products/featured");
  return response.data;
};

/** Marca o desmarca un producto como destacado. El backend permite hasta 4. */
export const setProductFeatured = async (id, featured) => {
  const response = await api.patch(`/products/${id}/featured`, { featured });
  return response.data;
};

/** Cuántos productos se pueden destacar (igual que ProductService.MAX_FEATURED). */
export const MAX_FEATURED = 4;
