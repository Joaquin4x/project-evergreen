// Topes de "Armá tu mix" por tipo de ingrediente. Son los mismos que valida el backend (MixRules.java).

export const MAX_SEEDS_GRAMS = 100;
export const MAX_SEED_GRAMS_EACH = 50;
export const MAX_SWEET_GRAMS = 150;

export const MIX_ROLES = {
  BASE: { label: "Base", title: "Elegí tu base", hint: "Los frutos secos son al menos la mitad del frasco." },
  SEED: {
    label: "Semilla",
    title: "Sumale semillas",
    hint: `Hasta ${MAX_SEEDS_GRAMS} g en total y ${MAX_SEED_GRAMS_EACH} g de cada una.`,
  },
  SWEET: { label: "Extra dulce", title: "Un toque dulce", hint: `Hasta ${MAX_SWEET_GRAMS} g en total.` },
};

export function mixRole(product) {
  return product.mixRole || "BASE";
}

/** Gramos por tipo de una lista [{ product, grams }]. */
export function gramsByRole(parts) {
  const totals = { BASE: 0, SEED: 0, SWEET: 0 };
  for (const { product, grams } of parts) totals[mixRole(product)] += grams;
  return totals;
}

/**
 * Máximo que puede tener un ingrediente según los topes, sin contar el peso del frasco ni el stock.
 * Los extras (semillas y dulces) no pueden superar a la base.
 */
export function roleLimit(product, current, totals) {
  const role = mixRole(product);
  if (role === "BASE") return Infinity;
  const extrasRoom = totals.BASE - totals.SEED - totals.SWEET + current;
  if (role === "SEED") {
    return Math.min(MAX_SEED_GRAMS_EACH, MAX_SEEDS_GRAMS - totals.SEED + current, extrasRoom);
  }
  return Math.min(MAX_SWEET_GRAMS - totals.SWEET + current, extrasRoom);
}

/** Mensaje si la mezcla rompe algún tope (por ejemplo, al bajar la base después de sumar extras). */
export function mixProblem(totals) {
  if (totals.SEED > MAX_SEEDS_GRAMS) return `Podés sumar hasta ${MAX_SEEDS_GRAMS} g de semillas.`;
  if (totals.SWEET > MAX_SWEET_GRAMS) return `Podés sumar hasta ${MAX_SWEET_GRAMS} g de extras dulces.`;
  if (totals.BASE < totals.SEED + totals.SWEET) {
    return "Los frutos secos tienen que ser al menos la mitad del mix: sumá base o quitá extras.";
  }
  return null;
}
