import { createContext, useContext, useEffect, useState } from "react";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState(() => {
    const savedCart = localStorage.getItem("evergreen-cart");

    if (!savedCart) {
      return [];
    }

    try {
      return JSON.parse(savedCart);
    } catch (error) {
      console.error("Error leyendo carrito:", error);
      return [];
    }
  });

  const [isCartOpen, setIsCartOpen] = useState(false);

  // Guardar carrito
  useEffect(() => {
    localStorage.setItem("evergreen-cart", JSON.stringify(cartItems));
  }, [cartItems]);

  function openCart() {
    setIsCartOpen(true);
  }

  function closeCart() {
    setIsCartOpen(false);
  }

  function clearCart() {
    setCartItems([]);
  }

  // ==========================================
  // AGREGAR PRODUCTO
  // ==========================================

  function addToCart(product, size = null, quantity = 1) {
    const cartItemId = String(product.id);

    setCartItems((currentItems) => {
      const existingItem = currentItems.find(
        (item) => item.cartItemId === cartItemId
      );

      // Producto ya existente
      if (existingItem) {
        const newQuantity = Math.min(
          existingItem.quantity + quantity,
          product.stock
        );

        return currentItems.map((item) =>
          item.cartItemId === cartItemId
            ? {
                ...item,
                quantity: newQuantity,
                stock: product.stock,
              }
            : item
        );
      }

      // Producto nuevo
      return [
        ...currentItems,
        {
          cartItemId,

          id: product.id,
          name: product.name,
          imageUrl: product.imageUrl,
          price: product.price,
          stock: product.stock,

          quantity,
        },
      ];
    });

    openCart();
  }

  // ==========================================
  // TOTAL DE PRODUCTOS
  // ==========================================

  const totalItems = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );

  // ==========================================
  // PRECIO TOTAL
  // ==========================================

  const totalPrice = cartItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  // ==========================================
  // AUMENTAR CANTIDAD
  // ==========================================

  function increaseQuantity(cartItemId) {
    setCartItems((items) =>
      items.map((item) => {
        if (item.cartItemId !== cartItemId) {
          return item;
        }

        // No permitir superar stock
        if (item.quantity >= item.stock) {
          return item;
        }

        return {
          ...item,
          quantity: item.quantity + 1,
        };
      })
    );
  }

  // ==========================================
  // DISMINUIR CANTIDAD
  // ==========================================

  function decreaseQuantity(cartItemId) {
    setCartItems((items) =>
      items
        .map((item) =>
          item.cartItemId === cartItemId
            ? {
                ...item,
                quantity: item.quantity - 1,
              }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }

  // ==========================================
  // ELIMINAR
  // ==========================================

  function removeFromCart(cartItemId) {
    setCartItems((items) =>
      items.filter((item) => item.cartItemId !== cartItemId)
    );
  }

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,

        totalItems,
        totalPrice,

        isCartOpen,
        openCart,
        closeCart,

        clearCart,

        increaseQuantity,
        decreaseQuantity,
        removeFromCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}