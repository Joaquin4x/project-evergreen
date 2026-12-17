import { useEffect, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { LogOut, Sparkles, Trash2 } from "lucide-react";
import Container from "../components/layout/Container";
import { useAuth } from "../context/AuthContext";
import { deleteMyMix, getMyMixes, getMyOrders } from "../services/accountService";
import { getProducts } from "../services/productService";
import { ORDER_STATUS, apiErrorMessage } from "../services/orderService";

function formatDate(value) {
  return new Date(value).toLocaleDateString("es-UY", { dateStyle: "short" });
}

function money(value) {
  return `$${Number(value).toLocaleString("es-UY")}`;
}

function Account() {
  const { user, loading, logout } = useAuth();
  const navigate = useNavigate();

  const [mixes, setMixes] = useState(null);
  const [orders, setOrders] = useState(null);
  const [productNames, setProductNames] = useState({});
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    Promise.all([getMyMixes(), getMyOrders(), getProducts()])
      .then(([myMixes, myOrders, products]) => {
        if (cancelled) return;
        setMixes(myMixes);
        setOrders(myOrders);
        setProductNames(Object.fromEntries(products.map((p) => [p.id, p.name])));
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

  const cardClass = "rounded-3xl border border-[#C7A15A]/10 bg-[#182018] p-6 sm:p-8";

  return (
    <main className="min-h-screen bg-[#101511] pt-28 pb-20 text-[#F3EFE6]">
      <Container>
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs uppercase tracking-[0.35em] text-[#C7A15A]">Mi cuenta</span>
            <h1 className="mt-3 text-4xl font-bold">Hola, {user.firstName}</h1>
            <p className="mt-2 text-[#B8B3A7]">{user.email}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              logout();
              navigate("/");
            }}
            className="inline-flex items-center gap-2 rounded-full border border-[#C7A15A]/20 px-5 py-2 text-sm font-semibold text-[#B8B3A7] transition hover:border-[#C7A15A] hover:text-[#C7A15A]"
          >
            <LogOut size={16} />
            Cerrar sesión
          </button>
        </div>

        {error && (
          <p role="alert" className="mb-6 text-red-400">
            {error}
          </p>
        )}

        <div className="grid gap-8 lg:grid-cols-2">
          <section className={cardClass} aria-labelledby="mis-mixes">
            <h2 id="mis-mixes" className="text-2xl font-bold">
              Mis mixes
            </h2>
            {mixes === null && !error && <p className="mt-4 text-[#B8B3A7]">Cargando…</p>}
            {mixes?.length === 0 && (
              <p className="mt-4 text-[#B8B3A7]">
                Todavía no guardaste ninguno.{" "}
                <Link to="/armar-mix" className="text-[#C7A15A] underline">
                  Armá tu primer mix
                </Link>{" "}
                y tocá "Guardar mix".
              </p>
            )}
            <ul className="mt-4 space-y-3">
              {mixes?.map((mix) => (
                <li key={mix.id} className="rounded-2xl border border-[#C7A15A]/10 bg-[#101511] p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-semibold">{mix.name}</p>
                      <p className="mt-1 text-sm text-[#B8B3A7]">
                        {mix.components
                          .map((c) => `${productNames[c.productId] ?? "Ingrediente no disponible"} ${c.grams} g`)
                          .join(" · ")}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeMix(mix)}
                      aria-label={`Borrar ${mix.name}`}
                      className="shrink-0 text-red-400 transition hover:text-red-300"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                  <Link
                    to="/armar-mix"
                    state={{ savedMix: mix }}
                    className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-[#C7A15A] hover:underline"
                  >
                    <Sparkles size={14} />
                    Armarlo de nuevo
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <section className={cardClass} aria-labelledby="mis-pedidos">
            <h2 id="mis-pedidos" className="text-2xl font-bold">
              Mis pedidos
            </h2>
            {orders === null && !error && <p className="mt-4 text-[#B8B3A7]">Cargando…</p>}
            {orders?.length === 0 && (
              <p className="mt-4 text-[#B8B3A7]">
                Acá vas a ver los pedidos que hagas con tu sesión iniciada.
              </p>
            )}
            <ul className="mt-4 divide-y divide-[#C7A15A]/10">
              {orders?.map((order) => (
                <li key={order.code}>
                  <Link
                    to={`/pedido/${order.code}`}
                    className="flex items-center justify-between gap-3 py-3 transition hover:text-[#C7A15A]"
                  >
                    <span>
                      <span className="block font-semibold">{order.code}</span>
                      <span className="text-sm text-[#B8B3A7]">
                        {formatDate(order.createdAt)} · {ORDER_STATUS[order.status]?.label ?? order.status}
                      </span>
                    </span>
                    <span className="font-bold tabular-nums">{money(order.total)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </Container>
    </main>
  );
}

export default Account;
