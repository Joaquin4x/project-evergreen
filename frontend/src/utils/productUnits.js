// Los productos a granel (stockUnit "GRAMS") se venden en el catálogo por unidades
// de 100 g: su precio es el de 100 g y cada unidad descuenta 100 g de stock.
// Debe coincidir con OrderService.GRAMS_PER_UNIT en el backend.
export const GRAMS_PER_UNIT = 100;

export function isBulk(product) {
  return product?.stockUnit === "GRAMS";
}

/** Cuántas unidades se pueden vender con el stock actual. */
export function availableUnits(product) {
  const stock = product?.stock ?? 0;
  return isBulk(product) ? Math.floor(stock / GRAMS_PER_UNIT) : stock;
}

/** Texto de la unidad de venta, p. ej. "100 g", o "" si se vende por unidad. */
export function saleUnitLabel(product) {
  return isBulk(product) ? `${GRAMS_PER_UNIT} g` : "";
}
