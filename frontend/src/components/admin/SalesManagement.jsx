import { useState } from "react";
import { Minus, Plus, ShoppingBag } from "lucide-react";
import { adminProducts, recentSales } from "../../data/adminData";
import RecentSales from "./RecentSales";

function SalesManagement() {
  const [sales, setSales] = useState(recentSales);

  const [selectedProductId, setSelectedProductId] = useState(
    adminProducts[0]?.id ?? "",
  );

  const selectedProduct = adminProducts.find(
    (product) => product.id === Number(selectedProductId),
  );

  const [selectedSizeLabel, setSelectedSizeLabel] = useState(
    adminProducts[0]?.sizes[0]?.label ?? "",
  );

  const [quantity, setQuantity] = useState(1);
  const [customer, setCustomer] = useState("");

  const selectedSize =
    selectedProduct?.sizes.find((size) => size.label === selectedSizeLabel) ??
    selectedProduct?.sizes[0];

  const total = selectedSize ? selectedSize.price * quantity : 0;

  function handleProductChange(event) {
    const productId = Number(event.target.value);
    const product = adminProducts.find((item) => item.id === productId);

    setSelectedProductId(productId);
    setSelectedSizeLabel(product?.sizes[0]?.label ?? "");
    setQuantity(1);
  }

  function decreaseQuantity() {
    setQuantity((current) => Math.max(1, current - 1));
  }

  function increaseQuantity() {
    setQuantity((current) => current + 1);
  }

  function registerSale(event) {
    event.preventDefault();

    if (!selectedProduct || !selectedSize || !customer.trim()) {
      return;
    }

    const newSale = {
      id: crypto.randomUUID(),
      customer: customer.trim(),
      date: new Date().toLocaleDateString("es-UY"),
      total,
      status: "Sin preparar",
      paymentMethod: "Venta manual",
      product: selectedProduct.name,
      image: selectedProduct.image,
      size: selectedSize.label,
      quantity,
    };

    setSales((currentSales) => [newSale, ...currentSales]);

    setCustomer("");
    setQuantity(1);
  }

  function updateSaleStatus(saleId, status) {
    setSales((currentSales) =>
      currentSales.map((sale) =>
        sale.id === saleId ? { ...sale, status } : sale,
      ),
    );
  }

  return (
    <div className="mt-8 grid gap-6 xl:grid-cols-[0.8fr_1.4fr]">
      <form
        onSubmit={registerSale}
        className="self-start rounded-3xl border border-[#C7A15A]/10 bg-[#182018] p-4 sm:p-7"
      >
        <div className="flex items-start justify-evenly">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#C7A15A]">
              Gestión
            </p>

            <h3 className="mt-3 text-xl font-bold">Registrar nueva venta</h3>
          </div>

          <div className="rounded-2xl bg-[#C7A15A]/10 p-3 text-[#C7A15A]">
            <ShoppingBag size={22} />
          </div>
        </div>

        <label className="mt-7 block">
          <span className="text-sm text-[#B8B3A7]">Cliente</span>

          <input
            value={customer}
            onChange={(event) => setCustomer(event.target.value)}
            placeholder="Nombre del cliente"
            className="mt-2 w-full rounded-xl border border-[#C7A15A]/20 bg-[#101511] px-4 py-3 outline-none transition focus:border-[#C7A15A]"
          />
        </label>

        <label className="mt-5 block">
          <span className="text-sm text-[#B8B3A7]">Producto</span>

          <select
            value={selectedProductId}
            onChange={handleProductChange}
            className="mt-2 w-full rounded-xl border border-[#C7A15A]/20 bg-[#101511] px-4 py-3 outline-none transition focus:border-[#C7A15A]"
          >
            {adminProducts.map((product) => (
              <option key={product.id} value={product.id}>
                {product.name}
              </option>
            ))}
          </select>
        </label>

        {selectedProduct && (
          <div className="mt-5 overflow-hidden rounded-2xl border border-[#C7A15A]/10 bg-[#101511]">
            <img
              src={selectedProduct.image}
              alt={selectedProduct.name}
              className="h-40 w-full object-cover sm:h-48"
            />
            <div className="p-5">
              <h4 className="text-lg font-bold">{selectedProduct.name}</h4>

              <p className="mt-2 text-sm leading-relaxed text-[#B8B3A7]">
                {selectedProduct.description}
              </p>
            </div>
          </div>
        )}

        <div className="mt-6">
          <p className="text-sm text-[#B8B3A7]">Peso</p>

          <div className="mt-3 grid grid-cols-3 gap-2">
            {selectedProduct?.sizes.map((size) => (
              <button
                key={size.label}
                type="button"
                onClick={() => setSelectedSizeLabel(size.label)}
                className={`rounded-xl border px-2 py-3 text-xs font-semibold transition sm:px-5 sm:text-sm ${
                  selectedSize?.label === size.label
                    ? "border-[#C7A15A] bg-[#C7A15A] text-[#101511]"
                    : "border-[#C7A15A]/20 text-[#B8B3A7] hover:border-[#C7A15A]"
                }`}
              >
                {size.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6">
          <p className="text-sm text-[#B8B3A7]">Cantidad</p>

          <div className="mt-3 inline-flex items-center rounded-xl border border-[#C7A15A]/20">
            <button
              type="button"
              onClick={decreaseQuantity}
              className="p-3 text-[#B8B3A7] hover:text-[#C7A15A]"
            >
              <Minus size={17} />
            </button>

            <span className="min-w-12 text-center font-bold">{quantity}</span>

            <button
              type="button"
              onClick={increaseQuantity}
              className="p-3 text-[#B8B3A7] hover:text-[#C7A15A]"
            >
              <Plus size={17} />
            </button>
          </div>
        </div>
        <div className="mt-7 flex flex-col gap-2 border-t border-[#C7A15A]/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <span className="text-[#B8B3A7]">Total</span>

          <span className="text-2xl font-bold text-[#C7A15A] sm:text-3xl">
            ${total.toLocaleString("es-UY")}
          </span>
        </div>
        <button
          type="submit"
          disabled={!customer.trim() || !selectedProduct}
          className="mt-6 w-full rounded-xl bg-[#C7A15A] px-5 py-4 font-bold text-[#101511] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Registrar venta
        </button>
      </form>
      <RecentSales sales={sales} onStatusChange={updateSaleStatus} />
    </div>
  );
}

export default SalesManagement;
