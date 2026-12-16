import { Nut, X, Trash2 } from "lucide-react";
import { useCart } from "../../pages/useCart";
import { Link } from "react-router-dom";
import useEscapeKey from "../../hooks/useEscapeKey";
import { FREE_SHIPPING_FROM } from "../../services/orderService";

const images = import.meta.glob(
  "../../assets/*",
  {
    eager: true,
    query: "?url",
    import: "default",
  }
);

function getImageUrl(imageUrl) {
  if (!imageUrl) return null;

  if (imageUrl.startsWith("http")) {
    return imageUrl;
  }

  const fileName = imageUrl.split("/").pop();

  const imageKey = Object.keys(images).find(
    (key) => key.split("/").pop() === fileName
  );

  return imageKey ? images[imageKey] : null;
}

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

  useEscapeKey(isCartOpen, closeCart);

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

          {/* HEADER */}

          <div className="flex items-center justify-between border-b border-[#C7A15A]/10 p-6">
            <h2 className="text-2xl font-bold">
              Mi carrito
            </h2>

            <button
              onClick={closeCart}
              className="text-[#B8B3A7] transition hover:text-[#C7A15A]"
              aria-label="Cerrar carrito"
            >
              <X size={24} />
            </button>
          </div>

          {/* PRODUCTOS */}

          <div className="flex-1 overflow-y-auto p-6">

            {cartItems.length === 0 ? (
              <div className="flex h-full items-center justify-center">
                <p className="text-[#B8B3A7]">
                  Tu carrito está vacío.
                </p>
              </div>
            ) : (
              <div className="space-y-4">

                {cartItems.map((item) => {
                  const image = getImageUrl(item.imageUrl);

                  return (
                    <div
                      key={item.cartItemId}
                      className="rounded-2xl border border-[#C7A15A]/10 bg-[#182018] p-4"
                    >

                      <div className="flex gap-4">

                        {/* IMAGEN */}

                        {image ? (
                          <img
                            src={image}
                            alt={item.name}
                            className="h-20 w-20 rounded-xl object-cover"
                          />
                        ) : (
                          <div className="flex h-20 w-20 items-center justify-center rounded-xl bg-[#222B22] text-[#C7A15A]">
                            <Nut size={28} aria-hidden="true" />
                          </div>
                        )}

                        {/* INFORMACIÓN */}

                        <div className="flex-1">

                          <p className="font-bold">
                            {item.name}
                          </p>

                          <p className="mt-1 text-sm text-[#B8B3A7]">
                            ${item.price} c/u
                          </p>

                          {item.components?.length > 0 && (
                            <p className="mt-1 text-xs text-[#777F72]">
                              {item.components
                                .map((c) => `${c.name} ${c.grams} g`)
                                .join(" · ")}
                            </p>
                          )}

                          <p className="mt-2 font-semibold text-[#C7A15A]">
                            ${item.price * item.quantity}
                          </p>

                        </div>

                      </div>

                      {/* CONTROLES */}

                      <div className="mt-4 flex items-center justify-between">

                        <div className="inline-flex items-center rounded-full border border-[#C7A15A]/20">

                          <button
                            onClick={() =>
                              decreaseQuantity(item.cartItemId)
                            }
                            className="px-3 py-1 text-[#B8B3A7] transition hover:text-[#C7A15A]"
                          >
                            -
                          </button>

                          <span className="px-3 text-sm font-semibold">
                            {item.quantity}
                          </span>

                          <button
                            onClick={() =>
                              increaseQuantity(item.cartItemId)
                            }
                            disabled={
                              item.stock != null && item.quantity >= item.stock
                            }
                            className="px-3 py-1 text-[#B8B3A7] transition hover:text-[#C7A15A] disabled:cursor-not-allowed disabled:opacity-30"
                          >
                            +
                          </button>

                        </div>

                        <button
                          onClick={() =>
                            removeFromCart(item.cartItemId)
                          }
                          className="inline-flex items-center gap-2 text-sm text-red-400 transition hover:text-red-300"
                        >
                          <Trash2 size={16} />
                          Eliminar
                        </button>

                      </div>

                      {/* STOCK */}

                      {item.stock != null && (
                        <p className="mt-3 text-xs text-[#777F72]">
                          Stock disponible: {item.stock}
                        </p>
                      )}

                    </div>
                  );
                })}

              </div>
            )}

          </div>

          {/* TOTAL */}

          <div className="border-t border-[#C7A15A]/10 p-6">

            <div className="mb-5">
              <p className="text-sm text-[#B8B3A7]">
                {totalPrice >= FREE_SHIPPING_FROM ? (
                  <span className="font-semibold text-[#9EAD82]">¡Tenés envío gratis!</span>
                ) : (
                  <>
                    Te faltan <span className="font-semibold text-[#F3EFE6]">${FREE_SHIPPING_FROM - totalPrice}</span>{" "}
                    para el envío gratis.
                  </>
                )}
              </p>
              <div
                className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#C7A15A]/15"
                role="progressbar"
                aria-label="Progreso hacia el envío gratis"
                aria-valuemin={0}
                aria-valuemax={FREE_SHIPPING_FROM}
                aria-valuenow={Math.min(totalPrice, FREE_SHIPPING_FROM)}
              >
                <div
                  className="h-full rounded-full bg-[#C7A15A] transition-all"
                  style={{ width: `${Math.min(100, (totalPrice / FREE_SHIPPING_FROM) * 100)}%` }}
                />
              </div>
            </div>

            <div className="mb-5 flex items-center justify-between">

              <span className="text-[#B8B3A7]">
                Total
              </span>

              <span className="text-2xl font-bold">
                ${totalPrice}
              </span>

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