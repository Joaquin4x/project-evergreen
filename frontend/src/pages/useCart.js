import { createContext, useContext } from "react";

/** Contexto del carrito. El estado vive en CartProvider (CartContext.jsx). */
export const CartContext = createContext(null);

export function useCart() {
  return useContext(CartContext);
}
