import { createContext, useContext, useState } from "react";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState([]);

function addToCart(product, size, quantity = 1) {
  const cartItemId = `${product.id}-${size.label}`;

  setCartItems((currentItems) => {
    const existingItem = currentItems.find(
      (item) => item.cartItemId === cartItemId
    );

    if (existingItem) {
      return currentItems.map((item) =>
        item.cartItemId === cartItemId
          ? { ...item, quantity: item.quantity + quantity }
          : item
      );
    }

    return [
      ...currentItems,
      {
        cartItemId,
        id: product.id,
        title: product.title,
        image: product.image,
        size: size.label,
        price: size.price,
        quantity,
      },
    ];
  });
}

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}