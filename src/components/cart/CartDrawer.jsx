import { X, Trash2 } from "lucide-react";
import { useCart } from "../../pages/CartContext";
import { Link } from "react-router-dom";

function CartDrawer() {
  const {
    isCartOpen,
    closeCart,
    cartItems,
    totalPrice,
    increaseQuantity,
    decreaseQuantity,
    removeFromCart,
  } = useCart();

  return (
    <>
      {isCartOpen && (
        <div
          className="fixed inset-0 z-[90] bg-black/60 backdrop-blur-sm"
          onClick={closeCart}
        />
      )}

      <aside
        className={`
          fixed right-0 top-0 z-[100]
          h-full w-full max-w-md
          bg-[#101511]
          text-[#F3EFE6]
          border-l border-[#C7A15A]/20
          shadow-2xl
          transition-transform duration-300
          ${isCartOpen ? "translate-x-0" : "translate-x-full"}
        `}
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between border-b border-[#C7A15A]/10 p-6">
            <h2 className="text-2xl font-bold">Mi carrito</h2>

            <button
              onClick={closeCart}
              className="text-[#B8B3A7] transition hover:text-[#C7A15A]"
              aria-label="Cerrar carrito"
            >
              <X size={24} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-6">
            {cartItems.length === 0 ? (
              <p className="text-[#B8B3A7]">Tu carrito está vacío.</p>
            ) : (
              <div className="space-y-4">
                {cartItems.map((item) => (
                  <div
                    key={item.cartItemId}
                    className="rounded-2xl border border-[#C7A15A]/10 bg-[#182018] p-4"
                  >
                    <div className="flex gap-4">
                      <img
                        src={item.image}
                        alt={item.title}
                        className="h-20 w-20 rounded-xl object-cover"
                      />

                      <div className="flex-1">
                        <p className="font-bold">{item.title}</p>

                        <p className="mt-1 text-sm text-[#B8B3A7]">
                          {item.size}
                        </p>

                        <p className="mt-2 font-semibold text-[#C7A15A]">
                          ${item.price * item.quantity}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-full border border-[#C7A15A]/20">
                        <button
                          onClick={() => decreaseQuantity(item.cartItemId)}
                          className="px-3 py-1 text-[#B8B3A7] transition hover:text-[#C7A15A]"
                        >
                          -
                        </button>

                        <span className="px-3 text-sm font-semibold">
                          {item.quantity}
                        </span>

                        <button
                          onClick={() => increaseQuantity(item.cartItemId)}
                          className="px-3 py-1 text-[#B8B3A7] transition hover:text-[#C7A15A]"
                        >
                          +
                        </button>
                      </div>

                      <button
                        onClick={() => removeFromCart(item.cartItemId)}
                        className="inline-flex items-center gap-2 text-sm text-red-400 transition hover:text-red-300"
                      >
                        <Trash2 size={16} />
                        Eliminar
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="border-t border-[#C7A15A]/10 p-6">
            <div className="mb-5 flex items-center justify-between">
              <span className="text-[#B8B3A7]">Total</span>
              <span className="text-2xl font-bold">${totalPrice}</span>
            </div>

            <Link
              to="/checkout"
              onClick={closeCart}
              className="block w-full rounded-lg bg-[#C7A15A] px-6 py-4 text-center font-bold text-[#101511] transition hover:opacity-90"
            >
              Finalizar compra
            </Link>
          </div>
        </div>
      </aside>
    </>
  );
}

export default CartDrawer;
