import { createContext, useContext, useEffect, useState } from "react";
import { availableUnits, saleUnitLabel } from "../utils/productUnits";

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
    // Unidades vendibles: para productos a granel, stock en gramos / 100.
    const stock = availableUnits(product);
    const unitLabel = saleUnitLabel(product);

    setCartItems((currentItems) => {
      const existingItem = currentItems.find(
        (item) => item.cartItemId === cartItemId
      );

      // Producto ya existente
      if (existingItem) {
        const newQuantity = Math.min(
          existingItem.quantity + quantity,
          stock
        );

        return currentItems.map((item) =>
          item.cartItemId === cartItemId
            ? {
                ...item,
                quantity: newQuantity,
                stock,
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
          name: unitLabel ? `${product.name} (${unitLabel})` : product.name,
          imageUrl: product.imageUrl,
          price: product.price,
          stock,

          quantity: Math.min(quantity, stock),
        },
      ];
    });

    openCart();
  }

  // ==========================================
  // AGREGAR MEZCLA PERSONALIZADA
  // components: [{ productId, name, grams, price }]
  // (price = precio del producto por cada 100 g)
  // El backend recalcula precio y valida stock al confirmar.
  // ==========================================

  function addMixToCart(components, quantity = 1) {
    const sorted = [...components].sort((a, b) => a.productId - b.productId);
    const cartItemId = `mix-${sorted
      .map((c) => `${c.productId}:${c.grams}`)
      .join("-")}`;

    const totalGrams = sorted.reduce((sum, c) => sum + c.grams, 0);
    const price =
      Math.round(
        sorted.reduce((sum, c) => sum + (c.price * c.grams) / 100, 0) * 100,
      ) / 100;

    setCartItems((currentItems) => {
      const existingItem = currentItems.find(
        (item) => item.cartItemId === cartItemId,
      );

      if (existingItem) {
        return currentItems.map((item) =>
          item.cartItemId === cartItemId
            ? { ...item, quantity: item.quantity + quantity }
            : item,
        );
      }

      return [
        ...currentItems,
        {
          cartItemId,
          type: "mix",
          name: `Mezcla personalizada (${totalGrams} g)`,
          imageUrl: null,
          price,
          // El stock de una mezcla depende de sus ingredientes: lo valida el backend.
          stock: null,
          components: sorted.map(({ productId, name, grams }) => ({
            productId,
            name,
            grams,
          })),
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
        if (item.stock != null && item.quantity >= item.stock) {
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
        addMixToCart,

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