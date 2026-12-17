// Colores, recetas sugeridas y mezcla al azar para la página "Armá tu mix".
// Las recetas se arman con los ingredientes que haya disponibles: si falta
// alguno, se omite.

export const MAX_MIX_GRAMS = 500; // = OrderService.MAX_MIX_GRAMS en el backend
export const STEP_GRAMS = 25;

function normalize(text) {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();
}

// El orden importa: lo más específico primero ("tostada" antes que "almendra").
const COLOR_RULES = [
  ["almendras tostadas", "#9A5B2E"],
  ["almendra", "#C68B59"],
  ["nuez", "#6E4325"],
  ["nueces", "#6E4325"],
  ["caju", "#E2C48E"],
  ["castanas tostadas saladas", "#D6B47A"],
  ["castana", "#E2C48E"],
  ["pasas de uva jumbo", "#5B2C3A"],
  ["pasas", "#4A2330"],
  ["mani tostado salado", "#D8A657"],
  ["mani salado", "#D8A657"],
  ["mani", "#B98545"],
  ["pistacho", "#97AE55"],
  ["avena", "#E9DAB4"],
  ["zapallo", "#7E9B3E"],
  ["girasol", "#C9C2AE"],
  ["chia", "#5E5B55"],
  ["lino", "#9A5F2C"],
  ["sesamo", "#EFE0B8"],
  ["banana", "#E8C66A"],
  ["coco", "#F2EBDD"],
];

const FALLBACK_COLORS = ["#C7A15A", "#8C6E3F", "#B5764A", "#A3B86C", "#D9C08A"];

export function ingredientColor(product) {
  const name = normalize(product.name);
  const rule = COLOR_RULES.find(([keyword]) => name.includes(keyword));
  return rule ? rule[1] : FALLBACK_COLORS[product.id % FALLBACK_COLORS.length];
}

// Ícono de cada ingrediente. Almendra, nuez, cajú y pistacho no tienen emoji,
// así que usan dibujos propios (components/mix/NutIcon.jsx); el resto, emoji.
// El orden importa: lo más específico primero.
const ICON_RULES = [
  ["almendras tostadas", { type: "svg", kind: "almond-roasted" }],
  ["almendra", { type: "svg", kind: "almond" }],
  ["nuez", { type: "svg", kind: "walnut" }],
  ["nueces", { type: "svg", kind: "walnut" }],
  ["caju", { type: "svg", kind: "cashew" }],
  ["castana", { type: "svg", kind: "cashew" }],
  ["pistacho", { type: "svg", kind: "pistachio" }],
  ["pasas", { type: "emoji", char: "🍇" }],
  ["mani", { type: "emoji", char: "🥜" }],
  ["avena", { type: "emoji", char: "🌾" }],
  ["zapallo", { type: "svg", kind: "pumpkin-seed" }],
  ["girasol", { type: "svg", kind: "sunflower-seed" }],
  ["chia", { type: "svg", kind: "chia" }],
  ["lino", { type: "svg", kind: "flax" }],
  ["sesamo", { type: "svg", kind: "sesame" }],
  ["banana", { type: "svg", kind: "banana-chip" }],
  ["coco", { type: "emoji", char: "🥥" }],
];

const DEFAULT_ICON = { type: "emoji", char: "🌰" };

export function ingredientIcon(product) {
  const name = normalize(product.name);
  const rule = ICON_RULES.find(([keyword]) => name.includes(keyword));
  return rule ? rule[1] : DEFAULT_ICON;
}

/** Generador pseudoaleatorio con semilla: la misma semilla da siempre el mismo valor. */
function seeded(seed) {
  let t = (seed + 0x6d2b79f5) >>> 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

// Cuántos emojis entran en el frasco lleno (500 g).
const GRAINS_PER_FULL_JAR = 90;

/**
 * Posiciones de los emojis de una capa. Cada grano depende solo del producto y
 * de su número, así que al sumar gramos los existentes no se mueven: solo
 * aparecen granos nuevos.
 */
export function layerGrains(productId, grams) {
  const count = Math.max(1, Math.round((grams / MAX_MIX_GRAMS) * GRAINS_PER_FULL_JAR));

  return Array.from({ length: count }, (_, index) => {
    const seed = productId * 1000 + index;
    return {
      index,
      // Distribución en filas alternadas para que la capa se vea llena y pareja.
      // Entre 6 % y 94 % del ancho, para que no queden cortados en los bordes.
      left: 6 + ((index * 0.618 + seeded(seed) * 0.35) % 1) * 88,
      top: seeded(seed + 1) * 100,
      rotate: Math.round(seeded(seed + 2) * 80 - 40),
      size: 15 + Math.round(seeded(seed + 3) * 6),
    };
  });
}

export const RECIPES = [
  {
    id: "clasico",
    name: "Clásico",
    description: "Almendras, nueces, castañas y maní",
    total: 300,
    parts: [
      ["almendras naturales", 0.3],
      ["nueces", 0.3],
      ["castanas tostadas sin sal", 0.2],
      ["mani tostado sin sal", 0.2],
    ],
  },
  {
    id: "energia",
    name: "Energía",
    description: "Maní, almendras y pasas",
    total: 400,
    parts: [
      ["mani tostado sin sal", 0.4],
      ["almendras naturales", 0.3],
      ["pasas de uva medianas", 0.3],
    ],
  },
  {
    id: "premium",
    name: "Premium",
    description: "Castañas, nueces y almendras",
    total: 300,
    parts: [
      ["castanas tostadas sin sal", 0.4],
      ["nueces", 0.3],
      ["almendras naturales", 0.3],
    ],
  },
];

function roundToStep(grams) {
  return Math.round(grams / STEP_GRAMS) * STEP_GRAMS;
}

function capByStock(product, grams) {
  return Math.min(grams, Math.floor(product.stock / STEP_GRAMS) * STEP_GRAMS);
}

// Una selección es una lista ordenada [{ productId, grams }]: el orden es el de
// las capas del frasco (la primera queda abajo).

/** Ingredientes disponibles de la receta, en el orden de la receta. */
export function resolveRecipe(recipe, ingredients) {
  const selection = [];

  for (const [keyword, share] of recipe.parts) {
    const product = ingredients.find(
      (p) =>
        normalize(p.name).includes(keyword) &&
        !selection.some((item) => item.productId === p.id),
    );
    if (!product) continue;

    const grams = capByStock(product, roundToStep(recipe.total * share));
    if (grams > 0) selection.push({ productId: product.id, grams });
  }

  return selection;
}

/** Una receta se puede usar si tiene al menos dos ingredientes disponibles. */
export function isRecipeAvailable(recipe, ingredients) {
  return resolveRecipe(recipe, ingredients).length >= 2;
}

/** Mezcla al azar de 3 o 4 ingredientes, entre 200 y 500 g. */
export function randomMix(ingredients, random = Math.random) {
  const pool = ingredients.filter((p) => p.stock >= STEP_GRAMS);
  if (pool.length === 0) return [];

  const shuffled = [...pool].sort(() => random() - 0.5);
  const count = Math.min(shuffled.length, 3 + Math.floor(random() * 2));
  const chosen = shuffled.slice(0, count);

  const steps = 8 + Math.floor(random() * 13); // 200 g a 500 g, en pasos de 25 g
  const selection = Object.fromEntries(chosen.map((p) => [p.id, 0]));

  for (let i = 0; i < steps; i++) {
    const candidates = chosen.filter((p) => selection[p.id] + STEP_GRAMS <= p.stock);
    if (candidates.length === 0) break;
    // Cada ingrediente recibe al menos un paso antes de repartir el resto.
    const product =
      i < chosen.length && candidates.includes(chosen[i])
        ? chosen[i]
        : candidates[Math.floor(random() * candidates.length)];
    selection[product.id] += STEP_GRAMS;
  }

  return chosen
    .map((p) => ({ productId: p.id, grams: selection[p.id] }))
    .filter((item) => item.grams > 0);
}
