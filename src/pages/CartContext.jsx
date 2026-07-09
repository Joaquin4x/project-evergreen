import { createContext, useContext, useEffect, useState } from "react";
const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState(() => {
    const savedCart = localStorage.getItem("evergreen-cart");

    if (savedCart) {
      return JSON.parse(savedCart);
    }

    return [];
  });
  useEffect(() => {
    localStorage.setItem("evergreen-cart", JSON.stringify(cartItems));
  }, [cartItems]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  function clearCart() {
    setCartItems([]);
  }
  function openCart() {
    setIsCartOpen(true);
  }

  function closeCart() {
    setIsCartOpen(false);
  }

  function addToCart(product, size, quantity = 1) {
    const cartItemId = `${product.id}-${size.label}`;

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
          id: product.id,
          title: product.title,
          image: product.image,
          size: size.label,
          price: size.price,
          quantity,
        },
      ];
    });

    openCart();
  }

  const totalItems = cartItems.reduce(
    (total, item) => total + item.quantity,
    0,
  );

  const totalPrice = cartItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0,
  );
  function increaseQuantity(cartItemId) {
    setCartItems((items) =>
      items.map((item) =>
        item.cartItemId === cartItemId
          ? { ...item, quantity: item.quantity + 1 }
          : item,
      ),
    );
  }

  function decreaseQuantity(cartItemId) {
    setCartItems((items) =>
      items
        .map((item) =>
          item.cartItemId === cartItemId
            ? { ...item, quantity: item.quantity - 1 }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  }

  function removeFromCart(cartItemId) {
    setCartItems((items) =>
      items.filter((item) => item.cartItemId !== cartItemId),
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
