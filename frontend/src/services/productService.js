import { API_BASE_URL } from "./api";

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