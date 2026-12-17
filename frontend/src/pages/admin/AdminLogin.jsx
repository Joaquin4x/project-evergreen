import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { LogIn } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { apiErrorMessage } from "../../services/orderService";

function AdminLogin() {
  const { login, isAdmin, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || "/admin";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!loading && isAdmin) {
    return <Navigate to={redirectTo} replace />;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const user = await login(email.trim(), password);
      if (user.role !== "ADMIN") {
        setError("Tu cuenta no tiene permisos de administración.");
        return;
      }
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(
        err.response?.status === 401
          ? "Email o contraseña incorrectos."
          : apiErrorMessage(err, "No se pudo conectar con el servidor. Probá de nuevo."),
      );
    } finally {
      setSubmitting(false);
    }
  }

  const inputClass =
    "w-full rounded-lg border border-[#C7A15A]/20 bg-[#101511] px-4 py-3 text-[#F3EFE6] outline-none focus:border-[#C7A15A]";

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#0B0F0C] px-4 text-[#F3EFE6]">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm rounded-2xl border border-[#C7A15A]/10 bg-[#101511] p-8"
      >
        <p className="text-xs uppercase tracking-[0.35em] text-[#C7A15A]">
          Administración
        </p>
        <h1 className="mt-3 text-2xl font-bold">Natural Chill</h1>
        <p className="mt-2 text-sm text-[#B8B3A7]">Ingresá con tu cuenta de administrador.</p>

        <label className="mt-8 block text-sm font-semibold" htmlFor="email">
          Email
        </label>
        <input
          id="email"
          type="email"
          autoComplete="username"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={`mt-2 ${inputClass}`}
        />

        <label className="mt-5 block text-sm font-semibold" htmlFor="password">
          Contraseña
        </label>
        <input
          id="password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className={`mt-2 ${inputClass}`}
        />

        {error && (
          <p role="alert" className="mt-5 text-sm text-red-400">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#C7A15A] px-6 py-3 font-semibold text-[#101511] transition hover:opacity-90 disabled:opacity-60"
        >
          <LogIn size={18} />
          {submitting ? "Ingresando..." : "Ingresar"}
        </button>
      </form>
    </main>
  );
}

export default AdminLogin;
