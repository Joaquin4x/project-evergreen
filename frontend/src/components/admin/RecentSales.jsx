import { useState } from "react";
import { Eye } from "lucide-react";
import AdminModal from "./AdminModal";

function RecentSales({ sales, onStatusChange }) {
  const [selectedSale, setSelectedSale] = useState(null);

  function getStatusClass(status) {
    if (status === "Preparado") {
      return "bg-emerald-400/10 text-emerald-400";
    }

    if (status === "En proceso") {
      return "bg-blue-400/10 text-blue-400";
    }

    if (status === "Sin preparar") {
      return "bg-amber-400/10 text-amber-400";
    }

    if (status === "Cancelado") {
      return "bg-red-400/10 text-red-400";
    }

    return "bg-[#C7A15A]/10 text-[#C7A15A]";
  }

  return (
    <>
      <article className="overflow-hidden rounded-3xl border border-[#C7A15A]/10 bg-[#182018]">
        <div className="border-b border-[#C7A15A]/10 p-7">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#C7A15A]">
            Gestión de pedidos
          </p>

          <h3 className="mt-3 text-xl font-bold">
            Últimas ventas
          </h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead className="bg-[#101511]/50 text-xs uppercase tracking-wider text-[#7F877E]">
              <tr>
                <th className="px-6 py-4">Pedido</th>
                <th className="px-6 py-4">Producto</th>
                <th className="px-6 py-4">Cliente</th>
                <th className="px-6 py-4">Peso</th>
                <th className="px-6 py-4">Cantidad</th>
                <th className="px-6 py-4">Estado</th>
                <th className="px-6 py-4">Total</th>
                <th className="px-6 py-4 text-right">Detalle</th>
              </tr>
            </thead>

            <tbody>
              {sales.map((sale) => (
                <tr
                  key={sale.id}
                  className="border-t border-[#C7A15A]/10 transition hover:bg-[#101511]/40"
                >
                  <td className="px-6 py-5 font-semibold text-[#C7A15A]">
                    #{sale.id}
                  </td>

                  <td className="px-6 py-5">
                    <div className="flex items-center gap-3">
                      {sale.image && (
                        <img
                          src={sale.image}
                          alt={sale.product}
                          className="h-10 w-10 rounded-lg object-cover"
                        />
                      )}

                      <span className="font-semibold">
                        {sale.product ?? "Pedido online"}
                      </span>
                    </div>
                  </td>

                  <td className="px-6 py-5 text-[#B8B3A7]">
                    {sale.customer}
                  </td>

                  <td className="px-6 py-5 text-[#B8B3A7]">
                    {sale.size ?? "—"}
                  </td>

                  <td className="px-6 py-5">
                    {sale.quantity ?? 1}
                  </td>

                  <td className="px-6 py-5">
                    <select
                      value={sale.status}
                      onChange={(event) =>
                        onStatusChange?.(sale.id, event.target.value)
                      }
                      className={`rounded-full border-0 px-3 py-2 text-xs font-bold outline-none ${getStatusClass(
                        sale.status
                      )}`}
                    >
                      <option value="Sin preparar">Sin preparar</option>
                      <option value="En proceso">En proceso</option>
                      <option value="Preparado">Preparado</option>
                      <option value="Cancelado">Cancelado</option>
                    </select>
                  </td>

                  <td className="px-6 py-5 font-bold">
                    ${sale.total.toLocaleString("es-UY")}
                  </td>

                  <td className="px-6 py-5 text-right">
                    <button
                      type="button"
                      onClick={() => setSelectedSale(sale)}
                      className="rounded-xl border border-[#C7A15A]/10 p-2 text-[#B8B3A7] transition hover:border-[#C7A15A]/40 hover:text-[#C7A15A]"
                    >
                      <Eye size={17} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </article>

      <AdminModal
        isOpen={Boolean(selectedSale)}
        title={
          selectedSale
            ? `Pedido #${selectedSale.id}`
            : "Detalle del pedido"
        }
        onClose={() => setSelectedSale(null)}
      >
        {selectedSale && (
          <div className="space-y-5">
            {selectedSale.image && (
              <img
                src={selectedSale.image}
                alt={selectedSale.product}
                className="h-56 w-full rounded-2xl object-cover"
              />
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <Info label="Cliente" value={selectedSale.customer} />
              <Info
                label="Producto"
                value={selectedSale.product ?? "Pedido online"}
              />
              <Info
                label="Peso"
                value={selectedSale.size ?? "No especificado"}
              />
              <Info
                label="Cantidad"
                value={selectedSale.quantity ?? 1}
              />
              <Info label="Estado" value={selectedSale.status} />
              <Info
                label="Total"
                value={`$${selectedSale.total.toLocaleString("es-UY")}`}
              />
            </div>
          </div>
        )}
      </AdminModal>
    </>
  );
}

function Info({ label, value }) {
  return (
    <div className="rounded-2xl bg-[#101511] p-5">
      <p className="text-sm text-[#7F877E]">{label}</p>
      <p className="mt-2 font-semibold text-[#F3EFE6]">
        {value}
      </p>
    </div>
  );
}

export default RecentSales;