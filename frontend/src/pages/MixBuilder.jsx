import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Bookmark,
  Check,
  Minus,
  Plus,
  RotateCcw,
  ShoppingBag,
  Shuffle,
  Sparkles,
  Trash2,
} from "lucide-react";
import Container from "../components/layout/Container";
import { useCart } from "./useCart";
import { getProducts } from "../services/productService";
import { useAuth } from "../context/AuthContext";
import { getMyMixes, saveMyMix } from "../services/accountService";
import { apiErrorMessage } from "../services/orderService";
import { getImageUrl } from "../utils/imageUrl";
import IngredientIcon from "../components/mix/NutIcon";
import {
  MAX_MIX_GRAMS,
  RECIPES,
  STEP_GRAMS,
  ingredientColor,
  ingredientIcon,
  layerGrains,
  isRecipeAvailable,
  randomMix,
  resolveRecipe,
} from "../utils/mixRecipes";
import { MIX_ROLES, gramsByRole, mixProblem, mixRole, roleLimit } from "../utils/mixRules";

function money(value) {
  const number = Number(value);
  const decimals = Number.isInteger(number) ? 0 : 2;
  return `$${number.toLocaleString("es-UY", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}

/** Ingredientes válidos: activos, a granel, marcados para "Armá tu mix", que no sean un mix y con stock. */
function isIngredient(product) {
  return (
    product.active &&
    product.stockUnit === "GRAMS" &&
    product.productType !== "MIX" &&
    product.mixIngredient &&
    product.stock >= STEP_GRAMS
  );
}

function Jar({ layers, totalGrams }) {
  const marks = [100, 200, 300, 400, 500];

  return (
    <div className="flex flex-col items-center">
      {/* Tapa */}
      <div className="h-4 w-32 rounded-t-lg border-2 border-b-0 border-[#C7A15A]/50 bg-[#C7A15A]/20" />
      <div className="h-2 w-40 rounded-sm border-2 border-[#C7A15A]/50 bg-[#101511]" />

      {/* Frasco */}
      <div className="relative h-64 w-44 overflow-hidden rounded-t-2xl rounded-b-[2.75rem] border-2 border-[#C7A15A]/50 bg-[#101511]/70 shadow-inner shadow-black/60">
        <div className="absolute inset-0 flex flex-col-reverse">
          {layers.map(({ product, grams, color, icon }) => (
            <div
              key={product.id}
              title={`${product.name} · ${grams} g`}
              className="relative w-full border-t border-black/20 motion-safe:transition-[height] motion-safe:duration-500 motion-safe:ease-out"
              style={{
                height: `${(grams / MAX_MIX_GRAMS) * 100}%`,
                // Color de fondo más suave para que resalten los granos.
                backgroundColor: `${color}8C`,
              }}
            >
              {layerGrains(product.id, grams).map((grain) => (
                <span
                  key={grain.index}
                  aria-hidden="true"
                  className="mix-grain pointer-events-none absolute select-none"
                  style={{
                    left: `${grain.left}%`,
                    top: `${10 + grain.top * 0.8}%`,
                    "--grain-rotate": `${grain.rotate}deg`,
                  }}
                >
                  <IngredientIcon icon={icon} size={grain.size + 2} />
                </span>
              ))}
            </div>
          ))}
        </div>

        {/* Marcas de medida */}
        {marks.map((mark) => (
          <div
            key={mark}
            className="absolute right-0 flex items-center gap-1 pr-1.5"
            style={{ bottom: `calc(${(mark / MAX_MIX_GRAMS) * 100}% - 7px)` }}
          >
            <span className="text-[10px] text-[#F3EFE6]/60 [text-shadow:0_1px_2px_#000]">
              {mark}
            </span>
            <span className="h-px w-2.5 bg-[#F3EFE6]/40" />
          </div>
        ))}

        {/* Brillo del vidrio */}
        <div className="pointer-events-none absolute inset-y-4 left-3 w-3 rounded-full bg-white/10" />

        {totalGrams === 0 && (
          <p className="absolute inset-0 flex items-center justify-center px-6 text-center text-sm text-[#777F72]">
            Tu frasco está vacío
          </p>
        )}
      </div>

      <p className="mt-4 text-3xl font-bold" aria-live="polite">
        {totalGrams} g
        <span className="ml-1 text-base font-normal text-[#B8B3A7]">
          / {MAX_MIX_GRAMS} g
        </span>
      </p>
    </div>
  );
}

function IngredientCard({ product, grams, max, color, onChange }) {
  const image = getImageUrl(product.imageUrl);
  const selected = grams > 0;
  // Escala fija (0 a 500 g, o el stock si es menor): la posición refleja los gramos;
  // si no queda lugar en el frasco, setGrams frena el valor en el máximo posible.
  const sliderMax = Math.min(MAX_MIX_GRAMS, Math.floor(product.stock / STEP_GRAMS) * STEP_GRAMS);

  return (
    <li
      className={`flex flex-col rounded-2xl border border-l-4 p-4 motion-safe:transition ${
        selected
          ? "border-[#C7A15A]/60 bg-[#C7A15A]/5 shadow-lg shadow-black/20"
          : "border-[#C7A15A]/10 bg-[#182018]"
      }`}
      style={{ borderLeftColor: selected ? color : undefined }}
    >
      <div className="flex gap-4">
        <button
          type="button"
          onClick={() => onChange(selected ? 0 : Math.min(100, max))}
          disabled={!selected && max === 0}
          aria-label={
            selected
              ? `Quitar ${product.name} de la mezcla`
              : `Agregar 100 g de ${product.name}`
          }
          className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl disabled:cursor-not-allowed disabled:opacity-40"
        >
          {image ? (
            <img loading="lazy"
              src={image}
              alt=""
              className={`h-full w-full object-cover motion-safe:transition-transform motion-safe:duration-300 ${
                selected ? "scale-105" : "hover:scale-110"
              }`}
            />
          ) : (
            <span
              className="flex h-full w-full items-center justify-center text-xs text-[#101511]"
              style={{ backgroundColor: color }}
            >
              {product.name}
            </span>
          )}
          {selected && (
            <span className="absolute right-1 top-1 rounded-full bg-[#C7A15A] p-0.5 text-[#101511]">
              <Check size={12} strokeWidth={3} />
            </span>
          )}
        </button>

        <div className="min-w-0 flex-1 text-left">
          <p className="flex items-center gap-2 font-bold">
            <span
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-sm"
              style={{ backgroundColor: `${color}55` }}
              aria-hidden="true"
            >
              <IngredientIcon icon={ingredientIcon(product)} size={18} />
            </span>
            {product.name}
          </p>
          <p className="mt-1 text-sm text-[#B8B3A7]">{money(product.price)} / 100 g</p>
          {product.stock < MAX_MIX_GRAMS && (
            <p className="mt-1 text-xs text-amber-300">Quedan {product.stock} g</p>
          )}
          {!selected && max > 0 && (
            <p className="mt-1 text-xs text-[#777F72]">Tocá la foto para agregar {Math.min(100, max)} g</p>
          )}
          {!selected && max === 0 && mixRole(product) !== "BASE" && product.stock >= STEP_GRAMS && (
            <p className="mt-1 text-xs text-[#777F72]">Por ahora no entra: revisá los topes de esta sección</p>
          )}
        </div>
      </div>

      <input
        type="range"
        min={0}
        max={sliderMax}
        step={STEP_GRAMS}
        value={grams}
        onChange={(event) => onChange(Number(event.target.value))}
        disabled={!selected && max === 0}
        aria-label={`Gramos de ${product.name}`}
        aria-valuetext={`${grams} gramos`}
        className="mt-4 w-full cursor-pointer accent-[#C7A15A] disabled:cursor-not-allowed disabled:opacity-30"
      />

      <div className="mt-3 flex items-center justify-between gap-3">
        <div className="inline-flex items-center rounded-full border border-[#C7A15A]/20">
          <button
            type="button"
            onClick={() => onChange(grams - STEP_GRAMS)}
            disabled={grams === 0}
            aria-label={`Quitar ${STEP_GRAMS} g de ${product.name}`}
            className="p-2 text-[#B8B3A7] transition hover:text-[#C7A15A] disabled:cursor-not-allowed disabled:opacity-30"
          >
            <Minus size={16} />
          </button>
          <span className="w-16 text-center text-sm font-semibold tabular-nums">
            {grams} g
          </span>
          <button
            type="button"
            onClick={() => onChange(grams + STEP_GRAMS)}
            disabled={grams >= max}
            aria-label={`Agregar ${STEP_GRAMS} g de ${product.name}`}
            className="p-2 text-[#B8B3A7] transition hover:text-[#C7A15A] disabled:cursor-not-allowed disabled:opacity-30"
          >
            <Plus size={16} />
          </button>
        </div>

        <span className="text-sm font-semibold tabular-nums text-[#C7A15A]">
          {selected ? money((product.price * grams) / 100) : ""}
        </span>
      </div>
    </li>
  );
}

function MixBuilder() {
  const { addMixToCart } = useCart();

  const [ingredients, setIngredients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  // Lista ordenada [{ productId, grams }]: el orden es el de las capas del frasco.
  const [selection, setSelection] = useState([]);
  const [activeRecipe, setActiveRecipe] = useState(null);
  const [justAdded, setJustAdded] = useState(false);

  // Mixes guardados en la cuenta del cliente (solo con sesión iniciada).
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [savedMixes, setSavedMixes] = useState([]);
  const [mixName, setMixName] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState(null);
  const pendingSavedMix = useRef(location.state?.savedMix ?? null);
  // Al cerrar sesión la lista deja de mostrarse aunque siga en memoria.
  const visibleSavedMixes = user ? savedMixes : [];

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    getMyMixes()
      .then((mixes) => {
        if (!cancelled) setSavedMixes(mixes);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [user]);

  useEffect(() => {
    let cancelled = false;

    getProducts()
      .then((products) => {
        if (!cancelled) setIngredients(products.filter(isIngredient));
      })
      .catch(() => {
        if (!cancelled) setError("No pudimos cargar los ingredientes. Intentá de nuevo más tarde.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!justAdded) return;
    const timer = setTimeout(() => setJustAdded(false), 2000);
    return () => clearTimeout(timer);
  }, [justAdded]);

  const colors = useMemo(
    () => Object.fromEntries(ingredients.map((p) => [p.id, ingredientColor(p)])),
    [ingredients],
  );

  const recipes = useMemo(
    () => RECIPES.filter((recipe) => isRecipeAvailable(recipe, ingredients)),
    [ingredients],
  );

  // Capas en el orden en que se eligieron los ingredientes (la primera queda abajo).
  const chosen = useMemo(
    () =>
      selection
        .map(({ productId, grams }) => ({
          product: ingredients.find((p) => p.id === productId),
          grams,
        }))
        .filter(({ product, grams }) => product && grams > 0)
        .map((layer) => ({
          ...layer,
          color: colors[layer.product.id],
          icon: ingredientIcon(layer.product),
        })),
    [ingredients, selection, colors],
  );

  const totalGrams = chosen.reduce((sum, { grams }) => sum + grams, 0);
  const roleTotals = gramsByRole(chosen);
  const problem = mixProblem(roleTotals);
  const sections = Object.keys(MIX_ROLES)
    .map((role) => ({ role, products: ingredients.filter((p) => mixRole(p) === role) }))
    .filter((section) => section.products.length > 0);
  const remaining = MAX_MIX_GRAMS - totalGrams;
  const totalPrice =
    Math.round(
      chosen.reduce((sum, { product, grams }) => sum + (product.price * grams) / 100, 0) * 100,
    ) / 100;

  function gramsOf(product) {
    return selection.find((item) => item.productId === product.id)?.grams || 0;
  }

  function maxGramsFor(product) {
    const current = gramsOf(product);
    const byStock = Math.floor(product.stock / STEP_GRAMS) * STEP_GRAMS;
    return Math.max(0, Math.min(byStock, current + remaining, roleLimit(product, current, roleTotals)));
  }

  function setGrams(product, grams) {
    const clamped = Math.max(0, Math.min(grams, maxGramsFor(product)));
    setActiveRecipe(null);
    setSelection((current) => {
      // Al llegar a 0 sale de la lista; si vuelve, entra como capa nueva arriba.
      if (clamped === 0) return current.filter((item) => item.productId !== product.id);
      if (current.some((item) => item.productId === product.id)) {
        return current.map((item) =>
          item.productId === product.id ? { ...item, grams: clamped } : item,
        );
      }
      return [...current, { productId: product.id, grams: clamped }];
    });
  }

  function applyRecipe(recipe) {
    setSelection(resolveRecipe(recipe, ingredients));
    setActiveRecipe(recipe.id);
  }

  // Carga un mix guardado con lo que hoy está disponible: sin stock o desactivado, el ingrediente se omite.
  function applySavedMix(mix) {
    let room = MAX_MIX_GRAMS;
    const next = [];
    for (const { productId, grams } of mix.components) {
      const product = ingredients.find((p) => p.id === productId);
      if (!product) continue;
      const byStock = Math.floor(product.stock / STEP_GRAMS) * STEP_GRAMS;
      const g = Math.min(grams, byStock, room);
      if (g <= 0) continue;
      next.push({ productId, grams: g });
      room -= g;
    }
    setSelection(next);
    setActiveRecipe(`saved-${mix.id}`);
    const complete =
      next.length === mix.components.length &&
      next.every((item, i) => item.grams === mix.components[i].grams);
    setSaveMessage(
      complete
        ? null
        : { error: true, text: "Algunos ingredientes de este mix no están disponibles ahora y se ajustaron." },
    );
  }

  // Al llegar desde "Mi cuenta" con un mix elegido, se carga cuando están los ingredientes.
  useEffect(() => {
    if (!pendingSavedMix.current || ingredients.length === 0) return;
    applySavedMix(pendingSavedMix.current);
    pendingSavedMix.current = null;
    navigate(location.pathname, { replace: true, state: null });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ingredients]);

  async function handleSaveMix(e) {
    e.preventDefault();
    if (chosen.length === 0 || problem || !mixName.trim()) return;
    setSaving(true);
    setSaveMessage(null);
    try {
      const saved = await saveMyMix(
        mixName.trim(),
        chosen.map(({ product, grams }) => ({ productId: product.id, grams })),
      );
      setSavedMixes((current) => [saved, ...current]);
      setActiveRecipe(`saved-${saved.id}`);
      setMixName("");
      setSaveMessage({ error: false, text: `"${saved.name}" quedó guardado en tu cuenta.` });
    } catch (err) {
      setSaveMessage({ error: true, text: apiErrorMessage(err, "No pudimos guardar el mix. Intentá de nuevo.") });
    } finally {
      setSaving(false);
    }
  }

  function surpriseMe() {
    setSelection(randomMix(ingredients.filter((p) => mixRole(p) === "BASE")));
    setActiveRecipe("random");
  }

  function reset() {
    setSelection([]);
    setActiveRecipe(null);
  }

  function handleAddToCart() {
    if (chosen.length === 0 || problem) return;

    addMixToCart(
      chosen.map(({ product, grams }) => ({
        productId: product.id,
        name: product.name,
        grams,
        price: product.price,
      })),
    );
    reset();
    setJustAdded(true);
  }

  const addButtonLabel = justAdded ? "¡Mezcla agregada!" : "Agregar mezcla al carrito";

  return (
    <main className="min-h-screen bg-[#101511] pt-28 pb-36 text-[#F3EFE6] lg:pb-20">
      <Container>
        <div className="mb-8 max-w-2xl">
          <span className="text-xs uppercase tracking-[0.35em] text-[#C7A15A]">
            Mezcla personalizada
          </span>
          <h1 className="mt-3 text-4xl font-bold md:text-5xl">Armá tu mix</h1>
          <p className="mt-4 text-[#B8B3A7]">
            Llená tu frasco con tus frutos secos favoritos, hasta {MAX_MIX_GRAMS} g.
            Empezá con una receta o armalo de cero.
          </p>
        </div>

        {/* Recetas rápidas */}
        {!loading && !error && ingredients.length > 0 && (
          <section aria-label="Recetas sugeridas" className="mb-10">
            <div className="grid grid-cols-2 gap-3 sm:flex sm:flex-wrap">
              {visibleSavedMixes.map((mix) => (
                <button
                  key={`saved-${mix.id}`}
                  type="button"
                  onClick={() => applySavedMix(mix)}
                  aria-pressed={activeRecipe === `saved-${mix.id}`}
                  className={`rounded-2xl border px-5 py-3 text-left motion-safe:transition ${
                    activeRecipe === `saved-${mix.id}`
                      ? "border-[#C7A15A] bg-[#C7A15A]/15"
                      : "border-[#C7A15A]/20 bg-[#182018] hover:-translate-y-0.5 hover:border-[#C7A15A]/60"
                  }`}
                >
                  <span className="flex items-center gap-2 font-semibold">
                    <Bookmark size={15} className="text-[#C7A15A]" />
                    {mix.name}
                  </span>
                  <span className="mt-0.5 block text-xs text-[#B8B3A7]">Mi mix guardado</span>
                </button>
              ))}

              {recipes.map((recipe) => (
                <button
                  key={recipe.id}
                  type="button"
                  onClick={() => applyRecipe(recipe)}
                  aria-pressed={activeRecipe === recipe.id}
                  className={`group rounded-2xl border px-5 py-3 text-left motion-safe:transition ${
                    activeRecipe === recipe.id
                      ? "border-[#C7A15A] bg-[#C7A15A]/15"
                      : "border-[#C7A15A]/20 bg-[#182018] hover:-translate-y-0.5 hover:border-[#C7A15A]/60"
                  }`}
                >
                  <span className="flex items-center gap-2 font-semibold">
                    <Sparkles size={15} className="text-[#C7A15A]" />
                    {recipe.name}
                  </span>
                  <span className="mt-0.5 block text-xs text-[#B8B3A7]">
                    {recipe.description}
                  </span>
                </button>
              ))}

              <button
                type="button"
                onClick={surpriseMe}
                aria-pressed={activeRecipe === "random"}
                className={`rounded-2xl border px-5 py-3 text-left motion-safe:transition ${
                  activeRecipe === "random"
                    ? "border-[#C7A15A] bg-[#C7A15A]/15"
                    : "border-dashed border-[#C7A15A]/40 hover:-translate-y-0.5 hover:border-[#C7A15A]"
                }`}
              >
                <span className="flex items-center gap-2 font-semibold">
                  <Shuffle size={15} className="text-[#C7A15A]" />
                  Sorpréndeme
                </span>
                <span className="mt-0.5 block text-xs text-[#B8B3A7]">
                  Una mezcla al azar
                </span>
              </button>

              {totalGrams > 0 && (
                <button
                  type="button"
                  onClick={reset}
                  className="flex items-center gap-2 self-center rounded-full px-4 py-2 text-sm text-[#B8B3A7] transition hover:text-red-300"
                >
                  <RotateCcw size={15} />
                  Vaciar frasco
                </button>
              )}
            </div>
          </section>
        )}

        <div className="grid gap-10 lg:grid-cols-[1.4fr_0.8fr]">
          <section aria-label="Ingredientes">
            {loading && <p className="text-[#B8B3A7]">Cargando ingredientes...</p>}

            {error && (
              <p role="alert" className="text-red-300">
                {error}
              </p>
            )}

            {!loading && !error && ingredients.length === 0 && (
              <p className="text-[#B8B3A7]">No hay ingredientes disponibles en este momento.</p>
            )}

            <div className="space-y-10">
              {sections.map(({ role, products }) => (
                <div key={role}>
                  {sections.length > 1 && (
                    <div className="mb-4 text-left">
                      <h2 className="text-xl font-bold">{MIX_ROLES[role].title}</h2>
                      <p className="mt-1 text-sm text-[#B8B3A7]">{MIX_ROLES[role].hint}</p>
                    </div>
                  )}
                  <ul className="grid gap-4 sm:grid-cols-2">
                    {products.map((product) => (
                      <IngredientCard
                        key={product.id}
                        product={product}
                        grams={gramsOf(product)}
                        max={maxGramsFor(product)}
                        color={colors[product.id]}
                        onChange={(grams) => setGrams(product, grams)}
                      />
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          <aside className="self-start rounded-3xl border border-[#C7A15A]/10 bg-[#182018] p-8 lg:sticky lg:top-28">
            <h2 className="text-center text-2xl font-bold">Tu mezcla</h2>

            <div className="mt-6">
              <Jar layers={chosen} totalGrams={totalGrams} />
              {remaining === 0 && (
                <p className="mt-2 text-center text-xs text-[#C7A15A]">
                  ¡Frasco lleno! Llegaste al máximo de {MAX_MIX_GRAMS} g.
                </p>
              )}
            </div>

            {chosen.length > 0 && (
              <ul className="mt-6 space-y-3">
                {[...chosen].reverse().map(({ product, grams, color, icon }) => (
                  <li key={product.id} className="text-sm">
                    <div className="flex items-center justify-between gap-3">
                      <span className="flex min-w-0 items-center gap-2">
                        <span
                          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-sm"
                          style={{ backgroundColor: color }}
                          aria-hidden="true"
                        >
                          <IngredientIcon icon={icon} size={18} />
                        </span>
                        <span className="truncate">{product.name}</span>
                        <span className="shrink-0 text-[#B8B3A7]">
                          {Math.round((grams / totalGrams) * 100)}%
                        </span>
                      </span>
                      <span className="flex shrink-0 items-center gap-3 tabular-nums">
                        {money((product.price * grams) / 100)}
                        <button
                          type="button"
                          onClick={() => setGrams(product, 0)}
                          aria-label={`Quitar ${product.name} de la mezcla`}
                          className="text-red-400 transition hover:text-red-300"
                        >
                          <Trash2 size={15} />
                        </button>
                      </span>
                    </div>
                    <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-[#101511]">
                      <div
                        className="h-full rounded-full motion-safe:transition-[width] motion-safe:duration-500"
                        style={{ width: `${(grams / totalGrams) * 100}%`, backgroundColor: color }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            )}

            {problem && (
              <p role="alert" className="mt-6 rounded-xl border border-red-400/20 bg-red-400/5 px-4 py-3 text-sm text-red-300">
                {problem}
              </p>
            )}

            <div className="mt-6 flex justify-between border-t border-[#C7A15A]/10 pt-5 text-2xl font-bold">
              <span>Total</span>
              <span className="tabular-nums">{money(totalPrice)}</span>
            </div>

            <button
              type="button"
              onClick={handleAddToCart}
              disabled={chosen.length === 0 || Boolean(problem)}
              className={`mt-6 inline-flex w-full items-center justify-center gap-2 rounded-lg px-6 py-4 font-bold text-[#101511] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 ${
                justAdded ? "bg-emerald-400" : "bg-[#C7A15A]"
              }`}
            >
              {justAdded ? <Check size={18} /> : <ShoppingBag size={18} />}
              {addButtonLabel}
            </button>

            <p className="mt-3 text-center text-xs text-[#777F72]">
              El precio y el stock se confirman al finalizar la compra.
            </p>

            <div className="mt-6 border-t border-[#C7A15A]/10 pt-5">
              {user ? (
                <form onSubmit={handleSaveMix} className="flex gap-2">
                  <label htmlFor="mix-name" className="sr-only">
                    Nombre del mix
                  </label>
                  <input
                    id="mix-name"
                    value={mixName}
                    onChange={(e) => setMixName(e.target.value)}
                    maxLength={60}
                    placeholder="Nombre, ej.: Mi mix del gym"
                    className="min-w-0 flex-1 rounded-lg border border-[#C7A15A]/20 bg-[#101511] px-3 py-2 text-sm outline-none focus:border-[#C7A15A]"
                  />
                  <button
                    type="submit"
                    disabled={saving || chosen.length === 0 || Boolean(problem) || !mixName.trim()}
                    className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-[#C7A15A] px-3 py-2 text-sm font-semibold text-[#C7A15A] transition hover:bg-[#C7A15A] hover:text-[#101511] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Bookmark size={15} />
                    {saving ? "Guardando…" : "Guardar mix"}
                  </button>
                </form>
              ) : (
                <p className="text-center text-sm text-[#B8B3A7]">
                  <Link
                    to="/ingresar"
                    // Lleva el mix armado para recuperarlo al volver de ingresar.
                    state={{ from: "/armar-mix", fromState: selection.length ? { savedMix: { id: "draft", components: selection } } : null }}
                    className="font-semibold text-[#C7A15A] hover:underline">
                    Ingresá o creá una cuenta
                  </Link>{" "}
                  para guardar tus mixes.
                </p>
              )}
              {saveMessage && (
                <p
                  role="status"
                  className={`mt-2 text-sm ${saveMessage.error ? "text-red-400" : "text-emerald-300"}`}
                >
                  {saveMessage.text}
                </p>
              )}
            </div>
          </aside>
        </div>
      </Container>

      {/* Barra fija en móvil: el resumen queda debajo de la lista */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[#C7A15A]/20 bg-[#101511]/95 px-4 py-3 backdrop-blur-md lg:hidden">
        <div className="mx-auto flex max-w-xl items-center gap-4">
          <div className="min-w-0 flex-1">
            <div className="flex justify-between text-sm">
              <span className="font-semibold tabular-nums">
                {totalGrams} / {MAX_MIX_GRAMS} g
              </span>
              <span className="font-bold tabular-nums">{money(totalPrice)}</span>
            </div>
            <div className="mt-1.5 flex h-2 overflow-hidden rounded-full bg-[#182018]">
              {chosen.map(({ product, grams, color }) => (
                <div
                  key={product.id}
                  className="h-full motion-safe:transition-[width] motion-safe:duration-500"
                  style={{ width: `${(grams / MAX_MIX_GRAMS) * 100}%`, backgroundColor: color }}
                />
              ))}
            </div>
          </div>
          <button
            type="button"
            onClick={handleAddToCart}
            disabled={chosen.length === 0 || Boolean(problem)}
            aria-label={addButtonLabel}
            className={`inline-flex shrink-0 items-center gap-2 rounded-lg px-4 py-3 text-sm font-bold text-[#101511] transition disabled:cursor-not-allowed disabled:opacity-50 ${
              justAdded ? "bg-emerald-400" : "bg-[#C7A15A]"
            }`}
          >
            {justAdded ? <Check size={16} /> : <ShoppingBag size={16} />}
            {justAdded ? "¡Listo!" : "Agregar"}
          </button>
        </div>
      </div>
    </main>
  );
}

export default MixBuilder;
