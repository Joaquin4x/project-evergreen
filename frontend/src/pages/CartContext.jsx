import { useCallback, useEffect, useState } from "react";
import { availableUnits, packLabel, saleUnitLabel } from "../utils/productUnits";
import { getActiveProducts } from "../services/productService";
import { mixPrice, withCurrentPrices } from "../utils/cartPrices";
import { CartContext } from "./useCart";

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

  // El carrito guarda el precio de cuando se agregó: antes de pagar se pone al día.
  // Si falla no pasa nada: el backend rechaza un total distinto del que se ve.
  const refreshPrices = useCallback(
    () =>
      getActiveProducts()
        .then((products) => setCartItems((items) => withCurrentPrices(items, products)))
        .catch(() => {}),
    [],
  );

  // ==========================================
  // AGREGAR PRODUCTO
  // ==========================================

  // pack = { grams, price } si el producto se vende en paquetes (250 g, 500 g, 1 kg).
  // salted = true / false si el producto se ofrece con sal o sin sal; null si no.
  function addToCart(product, quantity = 1, pack = null, salted = null) {
    const cartItemId = [
      product.id,
      pack ? pack.grams : null,
      salted === null ? null : salted ? "con-sal" : "sin-sal",
    ]
      .filter((part) => part !== null)
      .join("-");
    // Unidades vendibles: paquetes de ese peso, bolsitas de 100 g o unidades.
    const stock = availableUnits(product, pack?.grams);
    const details = [
      pack ? packLabel(pack.grams) : saleUnitLabel(product),
      salted === null ? "" : salted ? "con sal" : "sin sal",
    ].filter(Boolean);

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
          name: details.length ? `${product.name} (${details.join(", ")})` : product.name,
          imageUrl: product.imageUrl,
          price: pack ? pack.price : product.price,
          grams: pack?.grams ?? null,
          salted,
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
    const price = mixPrice(sorted);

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
        refreshPrices,

        increaseQuantity,
        decreaseQuantity,
        removeFromCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}
