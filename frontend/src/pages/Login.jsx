import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { Bookmark, Package, TicketPercent, UserRound } from "lucide-react";
import Container from "../components/layout/Container";
import { useAuth } from "../context/AuthContext";
import { apiErrorMessage } from "../services/orderService";

const inputClass =
  "w-full rounded-lg border border-[#C7A15A]/20 bg-[#101511] px-4 py-3 text-base outline-none focus:border-[#C7A15A]";

/** Ingreso y registro de clientes. Vuelve a la página de donde vino (por ejemplo, el armador). */
function Login() {
  const { user, loading, login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || "/mi-cuenta";
  const fromState = location.state?.fromState ?? null;

  const [mode, setMode] = useState(location.state?.mode === "register" ? "register" : "login");
  const [form, setForm] = useState({ firstName: "", lastName: "", email: "", password: "" });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  if (!loading && user) return <Navigate to={from} replace state={fromState} />;

  const isRegister = mode === "register";
  const set = (field) => (e) => setForm((current) => ({ ...current, [field]: e.target.value }));

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      if (isRegister) {
        await register({
          firstName: form.firstName.trim(),
          lastName: form.lastName.trim(),
          email: form.email.trim(),
          password: form.password,
        });
      } else {
        await login(form.email.trim(), form.password);
      }
      navigate(from, { replace: true, state: fromState });
    } catch (err) {
      setError(
        !isRegister && err.response?.status === 401
          ? "El email o la contraseña no son correctos."
          : apiErrorMessage(err, "No pudimos conectar con el servidor. Intentá de nuevo."),
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#101511] pt-28 pb-20 text-left text-[#F3EFE6]">
      <Container>
        <div className="mx-auto max-w-md">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#C7A15A]/10 text-[#C7A15A]">
            <UserRound size={26} />
          </span>
          <p className="mt-6 text-xs uppercase tracking-[0.35em] text-[#C7A15A]">Tu cuenta</p>
          <h1 className="mt-2 text-4xl font-bold">{isRegister ? "Crear cuenta" : "Hola de nuevo"}</h1>
          <ul className="mt-4 space-y-2 text-sm text-[#B8B3A7]">
            {isRegister && (
              <li className="flex items-center gap-2">
                <TicketPercent size={15} className="shrink-0 text-[#C7A15A]" />
                Te mandamos por email un cupón del 10% para tu primera compra.
              </li>
            )}
            <li className="flex items-center gap-2">
              <Bookmark size={15} className="shrink-0 text-[#C7A15A]" />
              Guardá tus mixes favoritos y volvé a pedirlos en un toque.
            </li>
            <li className="flex items-center gap-2">
              <Package size={15} className="shrink-0 text-[#C7A15A]" />
              Seguí tus pedidos desde un solo lugar.
            </li>
          </ul>

          <div className="mt-8 grid grid-cols-2 rounded-full border border-[#C7A15A]/20 p-1" role="tablist">
            {[
              ["login", "Ingresar"],
              ["register", "Crear cuenta"],
            ].map(([value, label]) => (
              <button
                key={value}
                type="button"
                role="tab"
                aria-selected={mode === value}
                onClick={() => {
                  setMode(value);
                  setError("");
                }}
                className={`rounded-full py-2 text-sm font-semibold transition ${
                  mode === value ? "bg-[#C7A15A] text-[#101511]" : "text-[#B8B3A7] hover:text-[#C7A15A]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <form
            onSubmit={handleSubmit}
            className="mt-4 space-y-4 rounded-3xl border border-[#C7A15A]/10 bg-[#182018] p-6 shadow-xl shadow-black/20 sm:p-8"
          >
            {isRegister && (
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-sm">
                  <span className="mb-1.5 block text-[#B8B3A7]">Nombre</span>
                  <input required autoComplete="given-name" maxLength={100} value={form.firstName} onChange={set("firstName")} className={inputClass} />
                </label>
                <label className="block text-sm">
                  <span className="mb-1.5 block text-[#B8B3A7]">Apellido</span>
                  <input required autoComplete="family-name" maxLength={100} value={form.lastName} onChange={set("lastName")} className={inputClass} />
                </label>
              </div>
            )}

            <label className="block text-sm">
              <span className="mb-1.5 block text-[#B8B3A7]">Email</span>
              <input required type="email" autoComplete="email" maxLength={150} value={form.email} onChange={set("email")} className={inputClass} />
            </label>

            <label className="block text-sm">
              <span className="mb-1.5 block text-[#B8B3A7]">Contraseña</span>
              <input
                required
                type="password"
                minLength={isRegister ? 8 : undefined}
                autoComplete={isRegister ? "new-password" : "current-password"}
                value={form.password}
                onChange={set("password")}
                className={inputClass}
              />
              {isRegister && <span className="mt-1 block text-xs text-[#777F72]">Al menos 8 caracteres.</span>}
            </label>

            {!isRegister && (
              <p className="-mt-2 text-right text-sm">
                <Link to="/recuperar" className="text-[#C7A15A] hover:underline">
                  ¿Olvidaste tu contraseña?
                </Link>
              </p>
            )}

            {location.state?.notice && !error && (
              <p role="status" className="rounded-lg bg-emerald-400/10 px-3 py-2 text-sm text-emerald-300">
                {location.state.notice}
              </p>
            )}

            {error && (
              <p role="alert" className="text-sm text-red-400">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-lg bg-[#C7A15A] px-6 py-3 font-bold text-[#101511] transition hover:opacity-90 disabled:cursor-wait disabled:opacity-60"
            >
              {submitting ? "Un momento…" : isRegister ? "Crear cuenta" : "Ingresar"}
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-[#777F72]">
            ¿Preferís no crear cuenta? Podés comprar igual como invitado.
          </p>
        </div>
      </Container>
    </main>
  );
}

export default Login;
