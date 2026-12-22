import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { RefreshCw } from "lucide-react";

import StatCard from "../../components/admin/StatCard";
import ProjectionCard from "../../components/admin/ProjectionCard";
import SalesChart from "../../components/admin/SalesChart";

import { getOrders, ORDER_STATUS, ORDER_STATUS_STYLES } from "../../services/orderService";
import { getAllProductsAdmin } from "../../services/productService";
import { isLowStock, percentChange, summarizeSales } from "../../utils/dashboard";
import { useStore } from "../../context/StoreContext";

const money = (value) => `$${Math.round(value).toLocaleString("es-UY")}`;

function changeStat(current, previous) {
  const change = percentChange(current, previous);
  if (change === null) return { change: "Sin mes anterior", type: "neutral" };
  return { change: `${change > 0 ? "+" : ""}${change}%`, type: change < 0 ? "warning" : "positive" };
}

function Panel({ title, action, children }) {
  return (
    <article className="rounded-3xl border border-[#C7A15A]/10 bg-[#182018] p-7">
      <div className="flex items-center justify-between gap-4">
        <h3 className="text-xl font-bold">{title}</h3>
        {action}
      </div>
      <div className="mt-6">{children}</div>
    </article>
  );
}

const panelLink = (to, label) => (
  <Link to={to} className="text-sm font-semibold text-[#C7A15A] hover:underline">
    {label}
  </Link>
);

function AdminDashboard() {
  const [orders, setOrders] = useState(null);
  const [products, setProducts] = useState([]);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    Promise.all([getOrders(), getAllProductsAdmin()])
      .then(([orderList, productList]) => {
        if (cancelled) return;
        setOrders(orderList);
        setProducts(productList);
        setError("");
      })
      .catch(() => !cancelled && setError("No pudimos cargar los datos del dashboard."));
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const { store } = useStore();
  const feePercent = Number(store.mercadoPagoFeePercent ?? 0);
  const sales = useMemo(() => (orders ? summarizeSales(orders, new Date(), feePercent) : null), [orders, feePercent]);
  const lowStock = useMemo(() => products.filter((p) => p.active && isLowStock(p)), [products]);

  if (!sales) {
    return (
      <section className="flex min-h-screen items-center justify-center">
        <p className={error ? "text-red-400" : "text-[#C7A15A]"}>{error || "Cargando dashboard..."}</p>
      </section>
    );
  }

  const { current, previous } = sales;
  const monthName = new Date().toLocaleDateString("es-UY", { month: "long", year: "numeric" });
  const monthTitle = monthName.charAt(0).toUpperCase() + monthName.slice(1);

  const stats = [
    {
      title: "Ventas del mes",
      value: money(current.total),
      description: `Contra ${money(previous.total)} el mes anterior.`,
      ...changeStat(current.total, previous.total),
    },
    {
      title: "Ganancia del mes",
      value: current.costedCount ? money(current.profit) : "—",
      description: current.costedCount
        ? `De ${current.costedCount} de ${current.count} pedidos, los que tienen costos. Ya resta la comisión de Mercado Pago (${feePercent}%). Sin envíos.`
        : "Cargá el costo en Productos: se cuenta en las ventas nuevas.",
      change:
        current.costedRevenue > 0 ? `Margen ${Math.round((current.profit / current.costedRevenue) * 100)}%` : "Sin costos",
      type: !current.costedCount ? "neutral" : current.profit < 0 ? "warning" : "positive",
    },
    {
      title: "Pedidos del mes",
      value: current.count.toLocaleString("es-UY"),
      description: `Contra ${previous.count} el mes anterior.`,
      ...changeStat(current.count, previous.count),
    },
    {
      title: "Ticket promedio",
      value: money(sales.averageTicket),
      description: "Lo que gasta en promedio cada pedido este mes.",
      change: "Este mes",
      type: "neutral",
    },
    {
      title: "Stock bajo",
      value: lowStock.length,
      description: "Productos activos en o por debajo de su stock mínimo.",
      change: lowStock.length > 0 ? "Atención" : "OK",
      type: lowStock.length > 0 ? "warning" : "positive",
    },
  ];

  return (
    <section className="min-h-screen px-6 py-8 text-left md:px-10 lg:px-12">
      <header className="flex flex-col gap-6 border-b border-[#C7A15A]/10 pb-8 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.35em] text-[#C7A15A]">Panel administrativo</p>
          <h2 className="mt-3 text-3xl font-bold md:text-4xl">Resumen del negocio</h2>
          <p className="mt-2 text-sm text-[#B8B3A7]">{monthTitle}</p>
        </div>

        <button
          type="button"
          onClick={() => setReloadKey((k) => k + 1)}
          className="flex items-center gap-2 self-start rounded-xl border border-[#C7A15A]/20 px-4 py-3 text-sm font-semibold text-[#C7A15A] transition hover:border-[#C7A15A]/50 md:self-auto"
        >
          <RefreshCw size={17} />
          Actualizar
        </button>
      </header>

      {error && <p className="mt-6 text-sm text-red-400">{error}</p>}

      <div className="mt-10 grid gap-6 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-5">
        {stats.map((stat) => (
          <StatCard key={stat.title} stat={stat} />
        ))}
      </div>

      <div className="mt-8 grid gap-6 xl:grid-cols-3">
        <SalesChart months={sales.months} change={percentChange(current.total, previous.total)} />
        <ProjectionCard
          currentRevenue={current.total}
          projectedRevenue={sales.projected}
          daysElapsed={sales.daysElapsed}
          daysInMonth={sales.daysInMonth}
          previousMonthRevenue={previous.total}
        />
      </div>

      <div className="mt-8 grid gap-6 xl:grid-cols-3">
        <Panel title={`Pedidos para atender (${sales.pending.length})`} action={panelLink("/admin/pedidos", "Ver pedidos")}>
          {sales.pending.length === 0 ? (
            <p className="text-sm text-[#7F877E]">No hay pedidos pendientes.</p>
          ) : (
            <ul className="space-y-3">
              {sales.pending.slice(0, 6).map((order) => (
                <li key={order.id} className="flex items-center justify-between gap-3 text-sm">
                  <span className="min-w-0">
                    <Link to={`/admin/pedidos?q=${order.code}`} className="block font-semibold hover:text-[#C7A15A]">
                      {order.code}
                    </Link>
                    <span className="block truncate text-[#8d927f]">{order.customerName}</span>
                  </span>
                  <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${ORDER_STATUS_STYLES[order.status]}`}>
                    {ORDER_STATUS[order.status]?.label}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="Más vendidos del mes">
          {sales.topProducts.length === 0 ? (
            <p className="text-sm text-[#7F877E]">Todavía no hay ventas este mes.</p>
          ) : (
            <ol className="space-y-3">
              {sales.topProducts.map((product) => (
                <li key={product.name} className="flex items-center justify-between gap-3 text-sm">
                  <span className="min-w-0">
                    <span className="block truncate font-semibold" title={product.name}>{product.name}</span>
                    <span className="text-[#8d927f]">{product.quantity} vendidos
                      {product.profit !== null && ` · ganancia ${money(product.profit)}`}
                    </span>
                  </span>
                  <span className="shrink-0 font-semibold text-[#C7A15A]">{money(product.revenue)}</span>
                </li>
              ))}
            </ol>
          )}
        </Panel>

        <Panel title="Stock bajo" action={panelLink("/admin/productos?estado=low", "Reponer")}>
          {lowStock.length === 0 ? (
            <p className="text-sm text-[#7F877E]">Todo el stock está por encima del mínimo.</p>
          ) : (
            <ul className="space-y-3">
              {lowStock.slice(0, 6).map((product) => {
                const unit = product.stockUnit === "GRAMS" ? "g" : "u.";
                return (
                  <li key={product.id} className="flex items-center justify-between gap-3 text-sm">
                    <span className="truncate font-semibold" title={product.name}>{product.name}</span>
                    <span className="shrink-0 text-red-300">
                      {product.stock} {unit} <span className="text-[#7F877E]">/ mín. {product.minimumStock}</span>
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </Panel>
      </div>
    </section>
  );
}

export default AdminDashboard;
