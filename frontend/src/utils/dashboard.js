// Números del Dashboard calculados con los pedidos reales. Los cancelados no cuentan.
// shortcut: se calcula en el navegador con todos los pedidos; si pasan de unos miles, hacerlo en el backend.
import { itemKey, itemName } from "./customers.js";

const OPEN_STATUSES = ["CONFIRMED", "PREPARING", "READY", "IN_TRANSIT"];

/** Mismo criterio que el filtro "Stock bajo" de Productos. */
export const isLowStock = (product) => product.stock <= product.minimumStock;

const monthKey = (date) => `${date.getFullYear()}-${date.getMonth()}`;

/** Variación en %; null si el mes anterior no tuvo ventas (no hay con qué comparar). */
export function percentChange(current, previous) {
  return previous > 0 ? Math.round(((current - previous) / previous) * 100) : null;
}

/** `mercadoPagoFeePercent`: se resta de la ganancia de los pedidos pagados con Mercado Pago. */
export function summarizeSales(orders, now = new Date(), mercadoPagoFeePercent = 0) {
  const months = [];
  for (let i = 5; i >= 0; i--) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push({
      key: monthKey(date),
      label: date.toLocaleDateString("es-UY", { month: "short" }).replace(".", ""),
      total: 0,
      count: 0,
      // Solo de los pedidos con todos sus costos: productos menos descuentos y comisión, sin envío.
      profit: 0,
      costedRevenue: 0,
      costedCount: 0,
    });
  }
  const byKey = new Map(months.map((m) => [m.key, m]));
  const current = months[5];
  const products = new Map();

  for (const order of orders) {
    if (order.status === "CANCELLED") continue;
    const month = byKey.get(monthKey(new Date(order.createdAt)));
    if (!month) continue;
    month.total += Number(order.total);
    month.count += 1;
    if (order.items.every((item) => item.unitCost != null)) {
      const revenue = Number(order.subtotal) - Number(order.discount ?? 0) - Number(order.paymentDiscount ?? 0);
      month.costedRevenue += revenue;
      // Mercado Pago cobra sobre todo lo que paga el cliente, envío incluido.
      const fee = order.paymentMethod === "MERCADO_PAGO" ? (Number(order.total) * mercadoPagoFeePercent) / 100 : 0;
      month.profit += revenue - fee - order.items.reduce((sum, item) => sum + item.unitCost * item.quantity, 0);
      month.costedCount += 1;
    }
    if (month !== current) continue;
    for (const item of order.items) {
      const key = itemKey(item);
      const entry = products.get(key) ?? { name: itemName(item), quantity: 0, revenue: 0, profit: 0 };
      entry.quantity += item.quantity;
      entry.revenue += Number(item.subtotal);
      // Con una sola venta sin costo, la ganancia del producto no se conoce.
      entry.profit =
        entry.profit === null || item.unitCost == null
          ? null
          : entry.profit + Number(item.subtotal) - item.unitCost * item.quantity;
      products.set(key, entry);
    }
  }

  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const daysElapsed = now.getDate();

  return {
    months,
    current,
    previous: months[4],
    averageTicket: current.count ? current.total / current.count : 0,
    projected: Math.round((current.total / daysElapsed) * daysInMonth),
    daysElapsed,
    daysInMonth,
    topProducts: [...products.values()].sort((a, b) => b.revenue - a.revenue).slice(0, 5),
    pending: orders
      .filter((o) => OPEN_STATUSES.includes(o.status))
      .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt)),
  };
}
