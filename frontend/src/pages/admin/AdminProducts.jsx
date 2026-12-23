import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { AlertTriangle, ImageOff, Package, Pencil, Plus, RefreshCw, Search, Star } from "lucide-react";
import AdminModal from "../../components/admin/AdminModal";
import ProductForm from "../../components/admin/ProductForm";
import { isLowStock } from "../../utils/dashboard";
import { normalize } from "../../utils/text";
import { getCategories } from "../../services/categoryService";
import { apiErrorMessage } from "../../services/orderService";
import {
  getStockMovements,
  activateProduct,
  createProduct,
  deactivateProduct,
  getAllProductsAdmin,
  MAX_FEATURED,
  setProductFeatured,
  updateProduct,
  updateProductStock,
} from "../../services/productService";
import { getImageUrl } from "../../utils/imageUrl";
import { GRAMS_PER_UNIT, packOptions, unitProfits } from "../../utils/productUnits";

const STATUS_FILTERS = [
  { value: "all", label: "Todos" },
  { value: "active", label: "Activos" },
  { value: "low", label: "Stock bajo" },
  { value: "nocost", label: "Sin costo" },
  { value: "featured", label: "Destacados" },
  { value: "inactive", label: "Inactivos" },
];

function money(value) {
  const number = Number(value);
  const decimals = Number.isInteger(number) ? 0 : 2;
  return `$${number.toLocaleString("es-UY", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}

const isGrams = (product) => product.stockUnit === "GRAMS";

function formatAmount(product, amount) {
  if (!isGrams(product)) return `${amount.toLocaleString("es-UY")} u.`;
  return Math.abs(amount) >= 1000 ? `${(amount / 1000).toLocaleString("es-UY")} kg` : `${amount} g`;
}

const formatStock = (product) => formatAmount(product, product.stock);

/** Quién cambió el stock, cuánto, por qué y cuándo. */
function StockMovements({ product }) {
  const [state, setState] = useState({ movements: null, error: false });

  useEffect(() => {
    getStockMovements(product.id)
      .then((movements) => setState({ movements, error: false }))
      .catch(() => setState({ movements: null, error: true }));
  }, [product.id]);

  const { movements, error } = state;
  return (
    <section className="mt-8 border-t border-[#C7A15A]/10 pt-6 text-left">
      <h3 className="font-bold text-[#C7A15A]">Últimos movimientos</h3>
      {error && <p className="mt-3 text-sm text-red-300">No pudimos cargar el historial.</p>}
      {!error && !movements && <p className="mt-3 text-sm text-[#B8B3A7]">Cargando…</p>}
      {movements?.length === 0 && (
        <p className="mt-3 text-sm text-[#B8B3A7]">Todavía no hay movimientos registrados.</p>
      )}
      {movements?.length > 0 && (
        <ul className="mt-3 divide-y divide-[#C7A15A]/10">
          {movements.map((movement, index) => (
            <li key={index} className="flex items-start justify-between gap-4 py-3 text-sm">
              <div className="min-w-0">
                <p className="font-semibold">{movement.reason}</p>
                <p className="truncate text-[#B8B3A7]">
                  {new Date(movement.createdAt).toLocaleString("es-UY", { dateStyle: "short", timeStyle: "short" })}
                  {" · "}
                  {movement.actor}
                </p>
              </div>
              <div className="shrink-0 text-right">
                <p className={`font-bold ${movement.change > 0 ? "text-emerald-300" : "text-amber-300"}`}>
                  {movement.change > 0 ? "+" : "−"}
                  {formatAmount(product, Math.abs(movement.change))}
                </p>
                <p className="text-[#B8B3A7]">quedó {formatAmount(product, movement.stockAfter)}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function StatCard({ label, value, tone = "gold", onClick, active }) {
  const tones = {
    gold: "text-[#C7A15A]",
    green: "text-emerald-300",
    amber: "text-amber-300",
    gray: "text-[#B8B3A7]",
  };
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`rounded-2xl border bg-[#182018] p-5 text-left shadow-lg shadow-black/30 transition ${
        active ? "border-[#C7A15A]/60" : "border-transparent hover:border-[#C7A15A]/25"
      }`}
    >
      <p className="text-sm text-[#B8B3A7]">{label}</p>
      <p className={`mt-1 text-3xl font-bold ${tones[tone]}`}>{value}</p>
    </button>
  );
}

/** Ajuste rápido de stock: valor exacto o sumar/restar cantidades típicas. */
function StockAdjuster({ product, saving, serverError, onSave, onCancel }) {
  const [value, setValue] = useState(String(product.stock));
  const grams = isGrams(product);
  const steps = grams ? [100, 500, 1000] : [1, 5, 10];
  const parsed = Number(value);
  const valid = value !== "" && Number.isInteger(parsed) && parsed >= 0;
  const diff = valid ? parsed - product.stock : 0;

  function add(amount) {
    const base = Number.isInteger(Number(value)) ? Number(value) : product.stock;
    setValue(String(Math.max(0, base + amount)));
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (valid) onSave(parsed);
      }}
      className="space-y-5 text-left"
    >
      <p className="text-[#B8B3A7]">
        Stock actual: <strong className="text-[#F3EFE6]">{formatStock(product)}</strong>
        {grams && ` (${product.stock} g)`}
      </p>

      <div>
        <label htmlFor="stock-value" className="mb-2 block text-sm font-semibold">
          Nuevo stock {grams ? "(gramos)" : "(unidades)"}
        </label>
        <input
          id="stock-value"
          type="number"
          min="0"
          step="1"
          inputMode="numeric"
          autoFocus
          value={value}
          onChange={(e) => setValue(e.target.value)}
          className="w-full rounded-xl border border-[#C7A15A]/20 bg-[#101511] px-4 py-3 text-2xl font-bold outline-none focus:border-[#C7A15A]"
        />
        {!valid && <p className="mt-1.5 text-sm text-red-300">Ingresá un número entero, 0 o más.</p>}
      </div>

      <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
        {steps.flatMap((step) => [-step, step]).sort((a, b) => a - b).map((amount) => (
          <button
            key={amount}
            type="button"
            onClick={() => add(amount)}
            className="rounded-lg border border-[#C7A15A]/20 py-2 text-sm font-semibold transition hover:border-[#C7A15A] hover:text-[#C7A15A]"
          >
            {amount > 0 ? "+" : "−"}
            {Math.abs(amount) >= 1000 ? `${Math.abs(amount) / 1000} kg` : Math.abs(amount)}
            {grams && Math.abs(amount) < 1000 ? " g" : ""}
          </button>
        ))}
      </div>

      {valid && diff !== 0 && (
        <p className={`text-sm ${diff > 0 ? "text-emerald-300" : "text-amber-300"}`}>
          {diff > 0 ? "Entran" : "Salen"} {Math.abs(diff).toLocaleString("es-UY")} {grams ? "g" : "unidades"}.
          {grams &&
            packOptions(product).length === 0 &&
            ` Quedan ${Math.floor(parsed / GRAMS_PER_UNIT)} × ${GRAMS_PER_UNIT} g a la venta.`}
        </p>
      )}

      {serverError && (
        <p role="alert" className="rounded-xl bg-red-400/10 px-4 py-3 text-sm text-red-200">
          {serverError}
        </p>
      )}

      <div className="flex flex-col-reverse gap-3 border-t border-[#C7A15A]/10 pt-5 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-xl border border-[#C7A15A]/20 px-5 py-3 font-semibold text-[#B8B3A7] transition hover:text-[#F3EFE6]"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={!valid || diff === 0 || saving}
          className="rounded-xl bg-[#C7A15A] px-6 py-3 font-semibold text-[#101511] transition hover:bg-[#d6b36b] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {saving ? "Guardando…" : "Guardar stock"}
        </button>
      </div>
    </form>
  );
}

/** Porcentaje de ganancia al lado del precio; nada si el producto no tiene costo. */
function Margin({ profits }) {
  if (profits.length === 0) return null;
  const { profit, percent } = profits[0];
  return (
    <span className={`text-xs ${profit < 0 ? "text-red-300" : "text-emerald-300"}`} title={`Ganancia: ${money(profit)}`}>
      {" "}
      {percent}%
    </span>
  );
}

function ActiveToggle({ product, busy, onToggle }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={product.active}
      aria-label={`${product.active ? "Desactivar" : "Activar"} ${product.name}`}
      title={product.active ? "Visible en la tienda" : "Oculto en la tienda"}
      disabled={busy}
      onClick={onToggle}
      className={`relative h-6 w-11 shrink-0 rounded-full transition disabled:opacity-50 ${
        product.active ? "bg-emerald-500/80" : "bg-[#3A3F38]"
      }`}
    >
      <span
        className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
          product.active ? "translate-x-5" : ""
        }`}
      />
    </button>
  );
}

function FeaturedToggle({ product, busy, full, onToggle }) {
  const featured = product.featured;
  const blocked = !featured && (!product.active || full);
  const title = featured
    ? "Destacado en la home. Clic para quitarlo"
    : !product.active
      ? "Activá el producto para poder destacarlo"
      : full
        ? `Ya hay ${MAX_FEATURED} destacados. Quitá uno para destacar este`
        : "Destacar en la home";
  return (
    <button
      type="button"
      aria-pressed={featured}
      aria-label={`${featured ? "Quitar de destacados" : "Destacar"} ${product.name}`}
      title={title}
      disabled={busy || blocked}
      onClick={onToggle}
      className={`rounded-lg border p-2 transition disabled:cursor-not-allowed disabled:opacity-35 ${
        featured
          ? "border-[#C7A15A]/60 bg-[#C7A15A]/15 text-[#C7A15A]"
          : "border-[#C7A15A]/20 text-[#8F8A7F] enabled:hover:border-[#C7A15A] enabled:hover:text-[#C7A15A]"
      }`}
    >
      <Star size={16} fill={featured ? "currentColor" : "none"} />
    </button>
  );
}

function Thumb({ product }) {
  const url = getImageUrl(product.imageUrl);
  return (
    <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#101511]">
      {url ? (
        <img src={url} alt="" className={`h-full w-full object-cover ${product.active ? "" : "opacity-40 grayscale"}`} />
      ) : (
        <ImageOff size={20} className="text-[#5C5A52]" aria-hidden="true" />
      )}
    </div>
  );
}

function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loadState, setLoadState] = useState({ loading: true, error: "" });
  const [reloadKey, setReloadKey] = useState(0);

  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  // El Dashboard enlaza con ?estado=low.
  const [params] = useSearchParams();
  const [statusFilter, setStatusFilter] = useState(
    () => STATUS_FILTERS.find((f) => f.value === params.get("estado"))?.value ?? "all",
  );

  // Modal abierto: { type: "form", product | null } o { type: "stock", product }.
  const [modal, setModal] = useState(null);
  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState("");
  const [togglingId, setTogglingId] = useState(null);
  // Aviso temporal arriba de la lista: { text, error }.
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    let cancelled = false;
    Promise.all([getAllProductsAdmin(), getCategories()])
      .then(([productData, categoryData]) => {
        if (cancelled) return;
        setProducts(productData);
        setCategories(categoryData);
        setLoadState({ loading: false, error: "" });
      })
      .catch((err) => {
        if (!cancelled) {
          setLoadState({ loading: false, error: apiErrorMessage(err, "No pudimos cargar los productos.") });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), 3000);
    return () => clearTimeout(timer);
  }, [notice]);

  const stats = useMemo(
    () => ({
      total: products.length,
      active: products.filter((p) => p.active).length,
      low: products.filter((p) => p.active && isLowStock(p)).length,
      inactive: products.filter((p) => !p.active).length,
      featured: products.filter((p) => p.featured).length,
    }),
    [products],
  );

  const visible = useMemo(() => {
    const search = normalize(query.trim());
    return products
      .filter((p) => !search || normalize(p.name).includes(search))
      .filter((p) => !categoryFilter || String(p.categoryId) === categoryFilter)
      .filter((p) => {
        if (statusFilter === "active") return p.active;
        if (statusFilter === "inactive") return !p.active;
        if (statusFilter === "low") return p.active && isLowStock(p);
        if (statusFilter === "nocost") return p.active && p.cost == null;
        if (statusFilter === "featured") return p.featured;
        return true;
      })
      .sort((a, b) => Number(b.active) - Number(a.active) || a.name.localeCompare(b.name, "es"));
  }, [products, query, categoryFilter, statusFilter]);

  function replaceProduct(updated) {
    setProducts((current) => current.map((p) => (p.id === updated.id ? updated : p)));
  }

  function openModal(next) {
    setModalError("");
    setModal(next);
  }

  async function runModalAction(action, successMessage) {
    setSaving(true);
    setModalError("");
    try {
      await action();
      setModal(null);
      setNotice({ text: successMessage, error: false });
    } catch (err) {
      setModalError(apiErrorMessage(err, "No pudimos guardar los cambios."));
      // Si lo que cambió fue el stock, se muestra el actual para volver a guardar.
      getAllProductsAdmin()
        .then((fresh) => {
          setProducts(fresh);
          setModal((current) =>
            current?.product
              ? { ...current, product: fresh.find((p) => p.id === current.product.id) ?? current.product }
              : current,
          );
        })
        .catch(() => {});
    } finally {
      setSaving(false);
    }
  }

  function saveProduct(data) {
    const editing = modal.product;
    runModalAction(async () => {
      if (editing) {
        replaceProduct(await updateProduct(editing.id, data));
      } else {
        const created = await createProduct(data);
        setProducts((current) => [...current, created]);
      }
    }, editing ? "Producto actualizado." : "Producto creado.");
  }

  function saveStock(stock) {
    const { product } = modal;
    runModalAction(async () => {
      replaceProduct(await updateProductStock(product.id, stock, product.stock));
    }, `Stock de ${product.name} actualizado.`);
  }

  async function toggleActive(product) {
    if (
      product.active &&
      !window.confirm(`¿Ocultar "${product.name}" de la tienda? Podés volver a activarlo cuando quieras.`)
    ) {
      return;
    }
    setTogglingId(product.id);
    try {
      if (product.active) {
        await deactivateProduct(product.id);
        // El backend también lo saca de destacados.
        replaceProduct({ ...product, active: false, featured: false });
      } else {
        replaceProduct(await activateProduct(product.id));
      }
    } catch (err) {
      setNotice({ text: apiErrorMessage(err, "No pudimos cambiar el estado."), error: true });
    } finally {
      setTogglingId(null);
    }
  }

  async function toggleFeatured(product) {
    setTogglingId(product.id);
    try {
      const updated = await setProductFeatured(product.id, !product.featured);
      replaceProduct(updated);
      setNotice({
        text: updated.featured
          ? `${product.name} ahora aparece en la home.`
          : `${product.name} ya no aparece en la home.`,
        error: false,
      });
    } catch (err) {
      setNotice({ text: apiErrorMessage(err, "No pudimos cambiar el destacado."), error: true });
    } finally {
      setTogglingId(null);
    }
  }

  const featuredFull = stats.featured >= MAX_FEATURED;
  const filtersActive = query || categoryFilter || statusFilter !== "all";

  return (
    <div className="min-h-screen bg-[#101511] px-4 py-8 text-left text-[#F3EFE6] sm:px-8 sm:py-10">
      <div className="mx-auto max-w-7xl">
        {/* Encabezado */}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-widest text-[#C7A15A]">Panel de Administración</p>
            <h1 className="mt-2 text-3xl font-bold sm:text-4xl">Productos</h1>
            <p className="mt-2 text-[#B8B3A7]">Precios, stock e imágenes de lo que se vende en la tienda.</p>
          </div>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setReloadKey((key) => key + 1)}
              aria-label="Recargar productos"
              className="rounded-xl border border-[#C7A15A]/20 p-3 text-[#B8B3A7] transition hover:border-[#C7A15A]/50 hover:text-[#C7A15A]"
            >
              <RefreshCw size={20} />
            </button>
            <button
              type="button"
              onClick={() => openModal({ type: "form", product: null })}
              className="flex items-center gap-2 rounded-xl bg-[#C7A15A] px-5 py-3 font-semibold text-[#101511] transition hover:bg-[#d6b36b]"
            >
              <Plus size={20} />
              Nuevo producto
            </button>
          </div>
        </div>

        {/* Resumen (también filtra) */}
        <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-5">
          <StatCard label="Total" value={stats.total} onClick={() => setStatusFilter("all")} active={statusFilter === "all"} />
          <StatCard label="Activos" value={stats.active} tone="green" onClick={() => setStatusFilter("active")} active={statusFilter === "active"} />
          <StatCard label="Stock bajo" value={stats.low} tone="amber" onClick={() => setStatusFilter("low")} active={statusFilter === "low"} />
          <StatCard label="Inactivos" value={stats.inactive} tone="gray" onClick={() => setStatusFilter("inactive")} active={statusFilter === "inactive"} />
          <StatCard
            label="Destacados en la home"
            value={`${stats.featured} de ${MAX_FEATURED}`}
            onClick={() => setStatusFilter("featured")}
            active={statusFilter === "featured"}
          />
        </div>

        {/* Filtros */}
        <div className="mb-6 flex flex-col gap-3 md:flex-row md:flex-wrap">
          <label className="relative flex-1 md:min-w-60">
            <span className="sr-only">Buscar producto</span>
            <Search size={18} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-[#8F8A7F]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar por nombre"
              className="w-full rounded-xl border border-[#C7A15A]/15 bg-[#182018] py-3 pr-4 pl-11 outline-none focus:border-[#C7A15A]"
            />
          </label>
          <select
            aria-label="Filtrar por categoría"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-xl border border-[#C7A15A]/15 bg-[#182018] px-4 py-3 outline-none focus:border-[#C7A15A]"
          >
            <option value="">Todas las categorías</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
          <div className="flex flex-wrap gap-1 rounded-xl border border-[#C7A15A]/15 bg-[#182018] p-1" role="group" aria-label="Filtrar por estado">
            {STATUS_FILTERS.map((filter) => (
              <button
                key={filter.value}
                type="button"
                aria-pressed={statusFilter === filter.value}
                onClick={() => setStatusFilter(filter.value)}
                className={`flex-1 rounded-lg px-3 py-2 text-sm font-semibold whitespace-nowrap transition ${
                  statusFilter === filter.value ? "bg-[#C7A15A] text-[#101511]" : "text-[#B8B3A7] hover:text-[#F3EFE6]"
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>
        </div>

        {notice && (
          <p
            role={notice.error ? "alert" : "status"}
            className={`mb-4 rounded-xl px-4 py-3 text-sm ${
              notice.error ? "bg-red-400/10 text-red-200" : "bg-emerald-400/10 text-emerald-200"
            }`}
          >
            {notice.text}
          </p>
        )}

        {/* Lista */}
        <div className="overflow-hidden rounded-2xl bg-[#182018] shadow-lg shadow-black/30">
          {loadState.loading ? (
            <p className="p-10 text-center text-[#B8B3A7]">Cargando productos…</p>
          ) : loadState.error ? (
            <div className="p-10 text-center">
              <p className="text-red-200">{loadState.error}</p>
              <button
                type="button"
                onClick={() => setReloadKey((key) => key + 1)}
                className="mt-4 text-[#C7A15A] underline-offset-4 hover:underline"
              >
                Reintentar
              </button>
            </div>
          ) : visible.length === 0 ? (
            <div className="p-10 text-center text-[#B8B3A7]">
              <Package size={36} className="mx-auto text-[#5C5A52]" aria-hidden="true" />
              <p className="mt-3">{filtersActive ? "Ningún producto coincide con los filtros." : "Todavía no hay productos."}</p>
              {filtersActive && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setCategoryFilter("");
                    setStatusFilter("all");
                  }}
                  className="mt-3 text-[#C7A15A] underline-offset-4 hover:underline"
                >
                  Limpiar filtros
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="hidden grid-cols-[minmax(0,2.2fr)_1fr_1fr_1.2fr_auto] gap-4 border-b border-[#C7A15A]/10 px-5 py-3 text-xs font-semibold uppercase tracking-wider text-[#8F8A7F] md:grid">
                <span>Producto</span>
                <span>Precio</span>
                <span>Stock</span>
                <span>En tienda</span>
                <span className="sr-only">Acciones</span>
              </div>
              <ul className="divide-y divide-[#C7A15A]/10">
                {visible.map((product) => {
                  const low = isLowStock(product);
                  return (
                    <li
                      key={product.id}
                      className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-3 px-5 py-4 md:grid-cols-[minmax(0,2.2fr)_1fr_1fr_1.2fr_auto]"
                    >
                      {/* Producto */}
                      <div className="col-span-2 flex min-w-0 items-center gap-4 md:col-span-1">
                        <Thumb product={product} />
                        <div className="min-w-0">
                          <p className={`truncate font-semibold ${product.active ? "" : "text-[#8F8A7F]"}`}>{product.name}</p>
                          <div className="mt-1 flex flex-wrap gap-1.5 text-xs">
                            <span className="rounded-full bg-white/5 px-2 py-0.5 text-[#B8B3A7]">{product.categoryName}</span>
                            <span className="rounded-full bg-white/5 px-2 py-0.5 text-[#B8B3A7]">
                              {isGrams(product) ? "A granel" : "Por unidad"}
                            </span>
                            {product.featured && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-[#C7A15A]/15 px-2 py-0.5 text-[#C7A15A]">
                                <Star size={11} fill="currentColor" aria-hidden="true" />
                                Destacado
                              </span>
                            )}
                            {product.productType === "MIX" && (
                              <span className="rounded-full bg-[#C7A15A]/15 px-2 py-0.5 text-[#C7A15A]">Mix</span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Precio */}
                      {packOptions(product).length > 0 ? (
                        <p className="text-sm">
                          {packOptions(product).map((pack) => (
                            <span key={pack.grams} className="block">
                              <span className="font-semibold">{money(pack.price)}</span>
                              <span className="text-[#8F8A7F]"> / {pack.label}</span>
                              <Margin profits={unitProfits(product).filter((p) => p.label === pack.label)} />
                            </span>
                          ))}
                        </p>
                      ) : (
                        <p className="text-sm md:text-base">
                          <span className="font-semibold">{money(product.price)}</span>
                          <span className="text-[#8F8A7F]"> / {isGrams(product) ? "100 g" : "u."}</span>
                          <Margin profits={unitProfits(product)} />
                        </p>
                      )}

                      {/* Stock */}
                      <button
                        type="button"
                        onClick={() => openModal({ type: "stock", product })}
                        title="Ajustar stock"
                        className={`group flex items-center gap-2 justify-self-end rounded-lg px-2 py-1 text-sm font-semibold transition hover:bg-white/5 md:justify-self-start md:text-base ${
                          low && product.active ? "text-amber-300" : ""
                        }`}
                      >
                        {low && product.active && <AlertTriangle size={16} aria-label="Stock bajo" />}
                        {formatStock(product)}
                        <Pencil size={14} className="text-[#5C5A52] transition group-hover:text-[#C7A15A]" aria-hidden="true" />
                      </button>

                      {/* Activo */}
                      <div className="flex items-center gap-3">
                        <ActiveToggle
                          product={product}
                          busy={togglingId === product.id}
                          onToggle={() => toggleActive(product)}
                        />
                        <span className="text-sm text-[#B8B3A7]">{product.active ? "Visible" : "Oculto"}</span>
                      </div>

                      {/* Acciones */}
                      <div className="flex items-center gap-2 justify-self-end">
                        <FeaturedToggle
                          product={product}
                          busy={togglingId === product.id}
                          full={featuredFull}
                          onToggle={() => toggleFeatured(product)}
                        />
                        <button
                          type="button"
                          onClick={() => openModal({ type: "form", product })}
                          className="flex items-center gap-2 rounded-lg border border-[#C7A15A]/20 px-3 py-2 text-sm font-semibold text-[#C7A15A] transition hover:border-[#C7A15A] hover:bg-[#C7A15A]/10"
                        >
                          <Pencil size={15} />
                          Editar
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </div>
      </div>

      <AdminModal
        isOpen={modal?.type === "form"}
        title={modal?.product ? `Editar ${modal.product.name}` : "Nuevo producto"}
        onClose={() => setModal(null)}
      >
        {modal?.type === "form" && (
          <ProductForm
            key={modal.product?.id ?? "new"}
            product={modal.product}
            categories={categories}
            saving={saving}
            serverError={modalError}
            onSave={saveProduct}
            onCancel={() => setModal(null)}
          />
        )}
      </AdminModal>

      <AdminModal
        isOpen={modal?.type === "stock"}
        title={modal?.type === "stock" ? `Stock de ${modal.product.name}` : ""}
        onClose={() => setModal(null)}
      >
        {modal?.type === "stock" && (
          <StockAdjuster
            key={`${modal.product.id}-${modal.product.stock}`}
            product={modal.product}
            saving={saving}
            serverError={modalError}
            onSave={saveStock}
            onCancel={() => setModal(null)}
          />
        )}
        {modal?.type === "stock" && <StockMovements key={`movements-${modal.product.id}`} product={modal.product} />}
      </AdminModal>
    </div>
  );
}

export default AdminProducts;
