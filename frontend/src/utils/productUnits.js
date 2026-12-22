// Los productos a granel (stockUnit "GRAMS") tienen el stock en gramos.
// - Si tienen paquetes (por ejemplo 250 g, 500 g y 1 kg), se venden en esos paquetes
//   y cada uno descuenta su peso del stock.
// - Si no, se venden de a 100 g con `price`.
// `price` (cada 100 g) es además el que usa "Armá tu mix".
// Debe coincidir con OrderService / Product en el backend.
export const GRAMS_PER_UNIT = 100;

export function isBulk(product) {
  return product?.stockUnit === "GRAMS";
}

export function packLabel(grams) {
  return grams % 1000 === 0 ? `${grams / 1000} kg` : `${grams} g`;
}

/** Paquetes a la venta, del más chico al más grande: [{ grams, price, label }]. */
export function packOptions(product) {
  if (!isBulk(product) || !Array.isArray(product.packs)) return [];
  return [...product.packs]
    .sort((a, b) => a.grams - b.grams)
    .map((pack) => ({
      grams: pack.grams,
      price: Number(pack.price),
      packagingCost: Number(pack.packagingCost ?? 0),
      label: packLabel(pack.grams),
    }));
}

/**
 * Cuántas unidades se pueden vender con el stock actual: paquetes de `packGrams`,
 * bolsitas de 100 g si es a granel sin paquetes, o unidades.
 */
export function availableUnits(product, packGrams = null) {
  const stock = product?.stock ?? 0;
  if (packGrams) return Math.floor(stock / packGrams);
  return isBulk(product) ? Math.floor(stock / GRAMS_PER_UNIT) : stock;
}

/**
 * Ganancia de cada forma de venta según el costo: [{ label, profit, percent }], con el
 * porcentaje sobre el precio. Vacío si el producto no tiene costo cargado.
 */
export function unitProfits(product) {
  if (!(Number(product.cost) > 0)) return [];
  const packs = packOptions(product);
  const options = packs.length > 0
    ? packs.map((pack) => ({ ...pack, cost: (Number(product.cost) * pack.grams) / GRAMS_PER_UNIT + pack.packagingCost }))
    : [{ label: saleUnitLabel(product), price: Number(product.price), cost: Number(product.cost) }];
  return options
    .filter((option) => option.price > 0)
    .map(({ label, price, cost }) => ({
      label,
      profit: price - cost,
      percent: Math.round(((price - cost) / price) * 100),
    }));
}

/** Texto de la unidad de venta sin paquetes, p. ej. "100 g", o "" si se vende por unidad. */
export function saleUnitLabel(product) {
  return isBulk(product) && packOptions(product).length === 0 ? `${GRAMS_PER_UNIT} g` : "";
}

/**
 * Precio para mostrar en listados: el del paquete más chico (con "Desde" si hay
 * varios), el de 100 g, o el de la unidad.
 */
export function listPrice(product) {
  const packs = packOptions(product);
  if (packs.length > 0) {
    return { amount: packs[0].price, unit: packs[0].label, from: packs.length > 1 };
  }
  return { amount: product.price, unit: saleUnitLabel(product), from: false };
}
