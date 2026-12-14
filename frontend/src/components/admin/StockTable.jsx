import { useState } from "react";
import { PackagePlus, Pencil, TriangleAlert } from "lucide-react";
import AdminModal from "./AdminModal";
function StockTable({ products }) {
  const [stockItems, setStockItems] = useState(products);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [newStock, setNewStock] = useState("");
  function openEditModal(product) {
    setSelectedProduct(product);
    setNewStock(product.stock);
  }

  function saveStock() {
    const parsedStock = Number(newStock);

    if (Number.isNaN(parsedStock) || parsedStock < 0) return;

    setStockItems((currentItems) =>
      currentItems.map((product) =>
        product.id === selectedProduct.id
          ? { ...product, stock: parsedStock }
          : product,
      ),
    );

    setSelectedProduct(null);
  }
  function getStatus(product) {
    if (product.stock === 0) {
      return {
        label: "Agotado",
        className: "bg-red-400/10 text-red-400",
      };
    }

    if (product.stock <= product.minimumStock) {
      return {
        label: "Stock bajo",
        className: "bg-amber-400/10 text-amber-400",
      };
    }

    return {
      label: "Disponible",
      className: "bg-emerald-400/10 text-emerald-400",
    };
  }

  function replenishStock(productId) {
    setStockItems((currentItems) =>
      currentItems.map((product) =>
        product.id === productId
          ? { ...product, stock: product.stock + 10 }
          : product,
      ),
    );
  }

  return (
    <article className="overflow-hidden rounded-3xl border border-[#C7A15A]/10 bg-[#182018]">
      <div className="flex flex-col gap-4 border-b border-[#C7A15A]/10 p-7 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#C7A15A]">
            Inventario
          </p>

          <h3 className="mt-3 text-xl font-bold">Estado del stock</h3>
        </div>

        <div className="inline-flex items-center gap-2 rounded-full bg-amber-400/10 px-4 py-2 text-sm font-bold text-amber-400">
          <TriangleAlert size={17} />
          {
            stockItems.filter(
              (product) => product.stock <= product.minimumStock,
            ).length
          }{" "}
          productos requieren atención
        </div>
      </div>

<div className="overflow-x-auto overscroll-x-contain">
  <table className="w-full min-w-[850px] text-left">
          <thead className="bg-[#101511]/50 text-xs uppercase tracking-wider text-[#7F877E]">
            <tr>
              <th className="px-7 py-4">Producto</th>
              <th className="px-7 py-4">Categoría</th>
              <th className="px-7 py-4">Stock</th>
              <th className="px-7 py-4">Mínimo</th>
              <th className="px-7 py-4">Estado</th>
              <th className="px-7 py-4 text-right">Acciones</th>
            </tr>
          </thead>

          <tbody>
            {stockItems.map((product) => {
              const status = getStatus(product);

              return (
                <tr
                  key={product.id}
                  className="border-t border-[#C7A15A]/10 transition hover:bg-[#101511]/40"
                >
                  <td className="px-7 py-5 font-semibold text-[#F3EFE6]">
                    {product.name}
                  </td>

                  <td className="px-7 py-5 text-[#B8B3A7]">
                    {product.category}
                  </td>

                  <td className="px-7 py-5">
                    <span className="text-lg font-bold">{product.stock}</span>
                  </td>

                  <td className="px-7 py-5 text-[#B8B3A7]">
                    {product.minimumStock}
                  </td>

                  <td className="px-7 py-5">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-bold ${status.className}`}
                    >
                      {status.label}
                    </span>
                  </td>

                  <td className="px-7 py-5">
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => replenishStock(product.id)}
                        className="inline-flex items-center gap-2 rounded-xl border border-[#C7A15A]/20 px-3 py-2 text-sm font-semibold text-[#C7A15A] transition hover:bg-[#C7A15A] hover:text-[#101511]"
                      >
                        <PackagePlus size={16} />
                        Reponer
                      </button>

                      <button
                        type="button"
                        onClick={() => openEditModal(product)}
                        className="rounded-xl border border-[#C7A15A]/10 p-2 text-[#B8B3A7] transition hover:border-[#C7A15A]/40 hover:text-[#C7A15A]"
                        aria-label={`Editar ${product.name}`}
                      >
                        <Pencil size={17} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <AdminModal
  isOpen={Boolean(selectedProduct)}
  title="Editar stock"
  onClose={() => setSelectedProduct(null)}
>
  {selectedProduct && (
    <div>
      <p className="text-sm uppercase tracking-wider text-[#C7A15A]">
        Producto
      </p>

      <h3 className="mt-2 text-2xl font-bold">{selectedProduct.name}</h3>

      <label className="mt-8 block">
        <span className="text-sm text-[#B8B3A7]">Stock disponible</span>

        <input
          type="number"
          min="0"
          value={newStock}
          onChange={(event) => setNewStock(event.target.value)}
          className="mt-3 w-full rounded-xl border border-[#C7A15A]/20 bg-[#101511] px-4 py-3 outline-none transition focus:border-[#C7A15A]"
        />
      </label>

      <div className="mt-8 flex gap-3">
        <button
          type="button"
          onClick={() => setSelectedProduct(null)}
          className="flex-1 rounded-xl border border-[#C7A15A]/20 px-5 py-3 font-semibold text-[#B8B3A7] transition hover:border-[#C7A15A]"
        >
          Cancelar
        </button>

        <button
          type="button"
          onClick={saveStock}
          className="flex-1 rounded-xl bg-[#C7A15A] px-5 py-3 font-bold text-[#101511] transition hover:opacity-90"
        >
          Guardar
        </button>
      </div>
    </div>
  )}
</AdminModal>
    </article>
  );
}

export default StockTable;
