/**
 * El carrito con los precios actuales de `products` (los visibles en la tienda).
 * Devuelve el mismo array si no cambió nada. Lo que ya no se vende queda igual: lo rechaza el backend.
 */
export function withCurrentPrices(items, products) {
  const byId = new Map(products.map((product) => [product.id, product]));
  let changed = false;

  const updated = items.map((item) => {
    const price = currentPrice(item, byId);
    if (price == null || price === Number(item.price)) return item;
    changed = true;
    return { ...item, price };
  });

  return changed ? updated : items;
}

function currentPrice(item, byId) {
  if (item.type === "mix") {
    if (!item.components.every((c) => byId.has(c.productId))) return null;
    return mixPrice(item.components.map((c) => ({ grams: c.grams, price: byId.get(c.productId).price })));
  }
  const product = byId.get(item.id);
  if (!product) return null;
  if (!item.grams) return Number(product.price);
  const pack = product.packs?.find((p) => p.grams === item.grams);
  return pack ? Number(pack.price) : null;
}

/** Precio de una mezcla: cada ingrediente (`price` cada 100 g) redondeado a centavos, como el backend. */
export function mixPrice(components) {
  const cents = components.reduce((sum, c) => sum + Math.round((Math.round(c.price * 100) * c.grams) / 100), 0);
  return cents / 100;
}
