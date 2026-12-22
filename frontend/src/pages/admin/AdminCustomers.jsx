import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronDown, ChevronUp, RefreshCw, Search } from "lucide-react";
import { ORDER_STATUS, ORDER_STATUS_STYLES, apiErrorMessage, getOrders } from "../../services/orderService";
import { CUSTOMER_SORTS, summarizeCustomers } from "../../utils/customers";

function money(value) {
  return `$${Number(value).toLocaleString("es-UY")}`;
}

function formatDate(value) {
  return new Date(value).toLocaleDateString("es-UY", { dateStyle: "short" });
}

function plural(n, one, many) {
  return `${n} ${n === 1 ? one : many}`;
}

function CustomerOrders({ customer }) {
  return (
    <div className="border-t border-[#C7A15A]/10 bg-[#141B15] px-6 py-5">
      <div className="mb-4 flex flex-wrap gap-x-8 gap-y-1 text-sm text-[#B8B3A7]">
        <span>Email: <span className="text-[#F3EFE6]">{customer.email}</span></span>
        <span>Teléfono: <span className="text-[#F3EFE6]">{customer.phone}</span></span>
        <span>Cliente desde: <span className="text-[#F3EFE6]">{formatDate(customer.firstOrderAt)}</span></span>
      </div>
      <ul className="space-y-2">
        {customer.orders.map((order) => (
          <li
            key={order.id}
            className="grid gap-2 rounded-xl border border-[#C7A15A]/10 bg-[#182018] px-4 py-3 text-sm lg:grid-cols-[8rem_6rem_9rem_1fr_6rem] lg:items-center"
          >
            <Link to={`/admin/pedidos?q=${order.code}`} className="font-semibold hover:text-[#C7A15A]">
              {order.code}
            </Link>
            <span className="text-[#B8B3A7]">{formatDate(order.createdAt)}</span>
            <span>
              <span className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${ORDER_STATUS_STYLES[order.status]}`}>
                {ORDER_STATUS[order.status]?.label ?? order.status}
              </span>
            </span>
            <span className="text-[#B8B3A7]">
              {order.items.map((item) => `${item.quantity} × ${item.name}`).join(", ")}
            </span>
            <span className={`font-semibold lg:text-right ${order.status === "CANCELLED" ? "text-[#8d927f] line-through" : ""}`}>
              {money(order.total)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function AdminCustomers() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sort, setSort] = useState("orders");
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    getOrders()
      .then((data) => {
        if (!cancelled) {
          setOrders(data);
          setError("");
        }
      })
      .catch((err) => {
        if (!cancelled) setError(apiErrorMessage(err, "No se pudieron cargar los clientes."));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const customers = useMemo(() => summarizeCustomers(orders), [orders]);
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = q
      ? customers.filter((c) => [c.name, c.email, c.phone].some((v) => (v || "").toLowerCase().includes(q)))
      : customers;
    return [...filtered].sort(CUSTOMER_SORTS[sort].compare);
  }, [customers, query, sort]);

  return (
    <div className="min-h-screen bg-[#101511] px-4 py-8 text-left sm:px-8 sm:py-10 text-[#F3EFE6]">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm uppercase tracking-widest text-[#C7A15A]">Panel de Administración</p>
            <h1 className="mt-2 text-4xl font-bold">Clientes</h1>
            <p className="mt-2 text-gray-400">
              Cada persona que compró, con sus pedidos y lo que más compra. Los pedidos cancelados no suman.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              setReloadKey((k) => k + 1);
            }}
            className="inline-flex items-center gap-2 rounded-lg border border-[#C7A15A]/30 px-4 py-2 text-sm font-semibold text-[#C7A15A] transition hover:bg-[#C7A15A]/10"
          >
            <RefreshCw size={16} />
            Actualizar
          </button>
        </div>

        <div className="mb-6 flex flex-wrap items-center gap-3">
          <label className="relative min-w-[16rem] flex-1">
            <span className="sr-only">Buscar cliente</span>
            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#8d927f]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar por nombre, email o teléfono"
              className="w-full rounded-lg border border-[#C7A15A]/20 bg-[#182018] py-2 pl-9 pr-3 text-sm outline-none focus:border-[#C7A15A]"
            />
          </label>
          <label className="flex items-center gap-2 text-sm text-[#B8B3A7]">
            Ordenar por
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="rounded-lg border border-[#C7A15A]/20 bg-[#182018] px-3 py-2 text-base text-[#F3EFE6] outline-none focus:border-[#C7A15A]"
            >
              {Object.entries(CUSTOMER_SORTS).map(([value, { label }]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
        </div>

        {error && (
          <p role="alert" className="mb-6 text-red-300">
            {error}
          </p>
        )}

        <div className="overflow-hidden rounded-2xl border border-[#C7A15A]/10 bg-[#182018]">
          {loading ? (
            <p className="p-8 text-center text-[#B8B3A7]">Cargando clientes...</p>
          ) : visible.length === 0 ? (
            <p className="p-8 text-center text-[#B8B3A7]">
              {query ? "Ningún cliente coincide con la búsqueda." : "Todavía no hay clientes."}
            </p>
          ) : (
            <>
              <div className="hidden grid-cols-[minmax(0,2fr)_5.5rem_6rem_minmax(0,1.4fr)_6rem_auto] gap-4 border-b border-[#C7A15A]/10 px-6 py-3 text-xs font-semibold uppercase tracking-wider text-[#8d927f] lg:grid">
                <span>Cliente</span>
                <span>Pedidos</span>
                <span>Gastado</span>
                <span>Más compra</span>
                <span>Último pedido</span>
                <span className="w-4" />
              </div>
              <ul>
                {visible.map((customer) => {
                  const open = expanded === customer.email;
                  return (
                    <li key={customer.email} className="border-b border-[#C7A15A]/10 last:border-b-0">
                      <button
                        type="button"
                        onClick={() => setExpanded(open ? null : customer.email)}
                        aria-expanded={open}
                        className="grid w-full grid-cols-[1fr_auto] items-center gap-4 px-6 py-4 text-left transition hover:bg-[#1E271E] lg:grid-cols-[minmax(0,2fr)_5.5rem_6rem_minmax(0,1.4fr)_6rem_auto]"
                      >
                        <span className="min-w-0">
                          <span className="block truncate font-semibold" title={customer.name}>{customer.name}</span>
                          <span className="block truncate text-sm text-[#8d927f]" title={customer.email}>{customer.email}</span>
                        </span>
                        <span className="hidden lg:block">{plural(customer.orderCount, "pedido", "pedidos")}</span>
                        <span className="hidden font-semibold text-[#C7A15A] lg:block">{money(customer.totalSpent)}</span>
                        <span className="hidden truncate text-sm text-[#B8B3A7] lg:block" title={customer.topItem?.name}>
                          {customer.topItem ? `${customer.topItem.name} (${customer.topItem.quantity})` : "—"}
                        </span>
                        <span className="hidden text-sm text-[#B8B3A7] lg:block">{formatDate(customer.lastOrderAt)}</span>
                        {open ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                        <span className="col-span-2 flex flex-wrap gap-x-4 text-sm text-[#B8B3A7] lg:hidden">
                          <span>{plural(customer.orderCount, "pedido", "pedidos")}</span>
                          <span className="text-[#C7A15A]">{money(customer.totalSpent)}</span>
                          {customer.topItem && <span>Más compra: {customer.topItem.name}</span>}
                        </span>
                      </button>
                      {open && <CustomerOrders customer={customer} />}
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </div>
        {!loading && customers.length > 0 && (
          <p className="mt-4 text-sm text-[#8d927f]">{plural(customers.length, "cliente", "clientes")}</p>
        )}
      </div>
    </div>
  );
}

export default AdminCustomers;
