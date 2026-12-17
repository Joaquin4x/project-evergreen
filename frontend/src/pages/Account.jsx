import { useEffect, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { ChevronRight, LogOut, Package, Plus, Sparkles, Trash2 } from "lucide-react";
import Container from "../components/layout/Container";
import { useAuth } from "../context/AuthContext";
import { deleteMyMix, getMyMixes, getMyOrders } from "../services/accountService";
import { getProducts } from "../services/productService";
import { ORDER_STATUS, apiErrorMessage } from "../services/orderService";
import { ingredientColor } from "../utils/mixRecipes";

function formatDate(value) {
  return new Date(value).toLocaleDateString("es-UY", { day: "numeric", month: "short", year: "numeric" });
}

function money(value) {
  const number = Number(value);
  const decimals = Number.isInteger(number) ? 0 : 2;
  return `$${number.toLocaleString("es-UY", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}`;
}

function statusStyle(status) {
  if (status === "CANCELLED") return "bg-red-400/10 text-red-300";
  if (status === "DELIVERED" || status === "COMPLETED") return "bg-emerald-400/10 text-emerald-300";
  return "bg-[#C7A15A]/15 text-[#E2C27F]";
}

/** Tarjeta de un mix guardado: barra con la proporción de cada ingrediente y precio con los valores de hoy. */
function SavedMixCard({ mix, products, onDelete }) {
  const parts = mix.components.map((c) => {
    const product = products[c.productId];
    return {
      ...c,
      name: product?.name ?? "Ingrediente no disponible",
      color: product ? ingredientColor(product) : "#3A3F38",
      price: product ? (product.price * c.grams) / 100 : 0,
    };
  });
  const grams = parts.reduce((sum, p) => sum + p.grams, 0);
  const price = parts.reduce((sum, p) => sum + p.price, 0);

  return (
    <li className="flex flex-col rounded-2xl border border-[#C7A15A]/10 bg-[#101511] p-5 transition hover:border-[#C7A15A]/30">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate text-lg font-semibold">{mix.name}</h3>
          <p className="mt-0.5 text-sm text-[#B8B3A7]">
            {grams} g · <span className="tabular-nums">{money(price)}</span>
          </p>
        </div>
        <button
          type="button"
          onClick={() => onDelete(mix)}
          aria-label={`Borrar ${mix.name}`}
          title="Borrar"
          className="-mr-1 -mt-1 rounded-lg p-2 text-[#777F72] transition hover:bg-red-400/10 hover:text-red-300"
        >
          <Trash2 size={16} />
        </button>
      </div>

      <div className="mt-4 flex h-2 overflow-hidden rounded-full bg-[#182018]" aria-hidden="true">
        {parts.map((p) => (
          <div key={p.productId} style={{ width: `${(p.grams / grams) * 100}%`, backgroundColor: p.color }} />
        ))}
      </div>

      <ul className="mt-4 flex-1 space-y-1.5 text-sm">
        {parts.map((p) => (
          <li key={p.productId} className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: p.color }} />
            <span className="min-w-0 flex-1 truncate text-[#D9D4C7]">{p.name}</span>
            <span className="shrink-0 tabular-nums text-[#B8B3A7]">{p.grams} g</span>
          </li>
        ))}
      </ul>

      <Link
        to="/armar-mix"
        state={{ savedMix: mix }}
        className="mt-5 inline-flex items-center justify-center gap-2 rounded-lg bg-[#C7A15A] px-4 py-2.5 text-sm font-bold text-[#101511] transition hover:opacity-90"
      >
        <Sparkles size={15} />
        Armarlo de nuevo
      </Link>
    </li>
  );
}

function EmptyState({ icon: Icon, text, to, cta }) {
  return (
    <div className="flex flex-col items-start gap-4 rounded-2xl border border-dashed border-[#C7A15A]/20 p-6">
      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#C7A15A]/10 text-[#C7A15A]">
        <Icon size={20} />
      </span>
      <p className="text-[#B8B3A7]">{text}</p>
      <Link to={to} className="text-sm font-semibold text-[#C7A15A] hover:underline">
        {cta} →
      </Link>
    </div>
  );
}

function Account() {
  const { user, loading, logout } = useAuth();
  const navigate = useNavigate();

  const [mixes, setMixes] = useState(null);
  const [orders, setOrders] = useState(null);
  const [products, setProducts] = useState({});
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    Promise.all([getMyMixes(), getMyOrders(), getProducts()])
      .then(([myMixes, myOrders, allProducts]) => {
        if (cancelled) return;
        setMixes(myMixes);
        setOrders(myOrders);
        setProducts(Object.fromEntries(allProducts.map((p) => [p.id, p])));
      })
      .catch((err) => {
        if (!cancelled) setError(apiErrorMessage(err, "No pudimos cargar tu cuenta. Intentá de nuevo."));
      });
    return () => {
      cancelled = true;
    };
  }, [user]);

  if (loading) {
    return <main className="min-h-screen bg-[#101511] pt-28 text-center text-[#B8B3A7]">Cargando…</main>;
  }
  if (!user) return <Navigate to="/ingresar" replace state={{ from: "/mi-cuenta" }} />;

  async function removeMix(mix) {
    if (!window.confirm(`¿Borrar "${mix.name}"?`)) return;
    try {
      await deleteMyMix(mix.id);
      setMixes((current) => current.filter((m) => m.id !== mix.id));
    } catch (err) {
      setError(apiErrorMessage(err));
    }
  }

  const sectionClass = "rounded-3xl border border-[#C7A15A]/10 bg-[#182018] p-6 sm:p-8";
  const initial = (`${user.firstName} ${user.email}`.match(/\p{L}/u)?.[0] ?? "?").toUpperCase();

  return (
    <main className="min-h-screen bg-[#101511] pt-28 pb-20 text-left text-[#F3EFE6]">
      <Container>
        <header className="mb-10 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-5">
            <span
              className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#E2C27F] to-[#9C7A3C] text-2xl font-bold text-[#101511] shadow-lg shadow-[#C7A15A]/10"
              aria-hidden="true"
            >
              {initial}
            </span>
            <div className="min-w-0">
              <p className="text-xs uppercase tracking-[0.35em] text-[#C7A15A]">Mi cuenta</p>
              <h1 className="mt-1 text-3xl font-bold sm:text-4xl">Hola, {user.firstName}</h1>
              <p className="mt-1 truncate text-sm text-[#B8B3A7]">{user.email}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              to="/armar-mix"
              className="inline-flex items-center gap-2 rounded-full bg-[#C7A15A] px-5 py-2.5 text-sm font-bold text-[#101511] transition hover:opacity-90"
            >
              <Plus size={16} />
              Armar un mix
            </Link>
            <button
              type="button"
              onClick={() => {
                logout();
                navigate("/");
              }}
              className="inline-flex items-center gap-2 rounded-full border border-[#C7A15A]/20 px-5 py-2.5 text-sm font-semibold text-[#B8B3A7] transition hover:border-[#C7A15A] hover:text-[#C7A15A]"
            >
              <LogOut size={16} />
              Cerrar sesión
            </button>
          </div>
        </header>

        {error && (
          <p role="alert" className="mb-6 rounded-xl border border-red-400/20 bg-red-400/5 px-4 py-3 text-red-300">
            {error}
          </p>
        )}

        <div className="grid items-start gap-8 lg:grid-cols-[1.5fr_1fr]">
          <section className={sectionClass} aria-labelledby="mis-mixes">
            <div className="flex items-baseline justify-between gap-4">
              <h2 id="mis-mixes" className="text-2xl font-bold">
                Mis mixes
              </h2>
              {mixes?.length > 0 && <span className="text-sm text-[#777F72]">{mixes.length} {mixes.length === 1 ? "guardado" : "guardados"}</span>}
            </div>

            <div className="mt-6">
              {mixes === null && !error && <p className="text-[#B8B3A7]">Cargando…</p>}
              {mixes?.length === 0 && (
                <EmptyState
                  icon={Sparkles}
                  text='Todavía no guardaste ningún mix. Armá uno y tocá "Guardar mix" para tenerlo siempre a mano.'
                  to="/armar-mix"
                  cta="Armar mi primer mix"
                />
              )}
              {mixes?.length > 0 && (
                <ul className="grid gap-4 sm:grid-cols-2">
                  {mixes.map((mix) => (
                    <SavedMixCard key={mix.id} mix={mix} products={products} onDelete={removeMix} />
                  ))}
                </ul>
              )}
              {mixes?.length > 0 && (
                <p className="mt-4 text-xs text-[#777F72]">Precios de hoy; se confirman al comprar.</p>
              )}
            </div>
          </section>

          <section className={sectionClass} aria-labelledby="mis-pedidos">
            <h2 id="mis-pedidos" className="text-2xl font-bold">
              Mis pedidos
            </h2>

            <div className="mt-6">
              {orders === null && !error && <p className="text-[#B8B3A7]">Cargando…</p>}
              {orders?.length === 0 && (
                <EmptyState
                  icon={Package}
                  text="Acá vas a ver los pedidos que hagas con tu sesión iniciada."
                  to="/catalogo"
                  cta="Ver productos"
                />
              )}
              {orders?.length > 0 && (
                <ul className="-mx-3">
                  {orders.map((order) => (
                    <li key={order.code}>
                      <Link
                        to={`/pedido/${order.code}`}
                        className="group flex items-center gap-3 rounded-xl px-3 py-3 transition hover:bg-[#101511]"
                      >
                        <span className="min-w-0 flex-1">
                          <span className="block font-semibold">{order.code}</span>
                          <span className="mt-0.5 flex flex-wrap items-center gap-2 text-sm text-[#B8B3A7]">
                            {formatDate(order.createdAt)}
                            <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${statusStyle(order.status)}`}>
                              {ORDER_STATUS[order.status]?.label ?? order.status}
                            </span>
                          </span>
                        </span>
                        <span className="font-bold tabular-nums">{money(order.total)}</span>
                        <ChevronRight size={16} className="text-[#777F72] transition group-hover:text-[#C7A15A]" />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        </div>
      </Container>
    </main>
  );
}

export default Account;
