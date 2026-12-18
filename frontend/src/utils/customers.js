// Agrupa los pedidos por cliente (email) para el panel de admin.
// Las compras como invitado entran igual: el cliente es su email.
// shortcut: se calcula en el navegador con todos los pedidos; si pasan de unos miles, hacerlo en el backend.

/** "Mezcla personalizada (500 g)" cuenta como un solo producto: la mezcla. */
export function itemKey(item) {
  return item.productId ? `p${item.productId}` : item.name.replace(/\s*\(.*\)$/, "");
}

export function itemName(item) {
  return item.productId ? item.name : item.name.replace(/\s*\(.*\)$/, "");
}

/**
 * Un resumen por cliente. Los pedidos cancelados se listan en su historial,
 * pero no suman a pedidos, gastado ni producto más comprado.
 */
export function summarizeCustomers(orders) {
  const byEmail = new Map();
  for (const order of orders) {
    const email = (order.customerEmail || "").trim().toLowerCase();
    if (!email) continue;
    if (!byEmail.has(email)) byEmail.set(email, []);
    byEmail.get(email).push(order);
  }

  return [...byEmail.entries()].map(([email, list]) => {
    const history = [...list].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    const valid = history.filter((o) => o.status !== "CANCELLED");
    const counts = new Map();
    for (const order of valid) {
      for (const item of order.items) {
        const key = itemKey(item);
        const current = counts.get(key) ?? { name: itemName(item), quantity: 0 };
        current.quantity += item.quantity;
        counts.set(key, current);
      }
    }
    const topItem = [...counts.values()].sort((a, b) => b.quantity - a.quantity || a.name.localeCompare(b.name))[0] ?? null;
    const latest = history[0];

    return {
      email,
      name: latest.customerName,
      phone: latest.customerPhone,
      orders: history,
      orderCount: valid.length,
      totalSpent: valid.reduce((sum, o) => sum + Number(o.total), 0),
      lastOrderAt: latest.createdAt,
      firstOrderAt: history[history.length - 1].createdAt,
      topItem,
    };
  });
}

export const CUSTOMER_SORTS = {
  orders: { label: "Más pedidos", compare: (a, b) => b.orderCount - a.orderCount || b.totalSpent - a.totalSpent },
  spent: { label: "Más gastado", compare: (a, b) => b.totalSpent - a.totalSpent },
  recent: { label: "Pedido más reciente", compare: (a, b) => new Date(b.lastOrderAt) - new Date(a.lastOrderAt) },
  oldest: { label: "Cliente más antiguo", compare: (a, b) => new Date(a.firstOrderAt) - new Date(b.firstOrderAt) },
  name: { label: "Nombre (A-Z)", compare: (a, b) => a.name.localeCompare(b.name, "es", { sensitivity: "base" }) },
};
