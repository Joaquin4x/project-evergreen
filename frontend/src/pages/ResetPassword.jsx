import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { KeyRound } from "lucide-react";
import Container from "../components/layout/Container";
import { useAuth } from "../context/AuthContext";
import { resetPassword } from "../services/authService";
import { apiErrorMessage } from "../services/orderService";

const inputClass =
  "w-full rounded-lg border border-[#C7A15A]/20 bg-[#101511] px-4 py-3 text-base outline-none focus:border-[#C7A15A]";

/** Elegir contraseña nueva desde el link del email (/restablecer?token=...). */
function ResetPassword() {
  const [params] = useSearchParams();
  const token = params.get("token") || "";
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    if (password !== confirm) {
      setError("Las contraseñas no coinciden.");
      return;
    }
    setError("");
    setSubmitting(true);
    try {
      await resetPassword(token, password);
      // Si había otra sesión abierta en este navegador, se cierra para entrar con la contraseña nueva.
      if (user) logout();
      navigate("/ingresar", {
        replace: true,
        state: { notice: "Listo, ya cambiaste tu contraseña. Ingresá con la nueva." },
      });
    } catch (err) {
      setError(apiErrorMessage(err, "No pudimos conectar con el servidor. Intentá de nuevo."));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#101511] pt-28 pb-20 text-left text-[#F3EFE6]">
      <Container>
        <div className="mx-auto max-w-md">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#C7A15A]/10 text-[#C7A15A]">
            <KeyRound size={26} />
          </span>
          <p className="mt-6 text-xs uppercase tracking-[0.35em] text-[#C7A15A]">Tu cuenta</p>
          <h1 className="mt-2 text-4xl font-bold">Contraseña nueva</h1>

          {!token ? (
            <p className="mt-4 text-[#B8B3A7]">
              Este link no es válido.{" "}
              <Link to="/recuperar" className="text-[#C7A15A] hover:underline">
                Pedí uno nuevo
              </Link>
              .
            </p>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="mt-6 space-y-4 rounded-3xl border border-[#C7A15A]/10 bg-[#182018] p-6 shadow-xl shadow-black/20 sm:p-8"
            >
              <label className="block text-sm">
                <span className="mb-1.5 block text-[#B8B3A7]">Contraseña nueva</span>
                <input
                  required
                  type="password"
                  minLength={8}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={inputClass}
                />
                <span className="mt-1 block text-xs text-[#777F72]">Al menos 8 caracteres.</span>
              </label>
              <label className="block text-sm">
                <span className="mb-1.5 block text-[#B8B3A7]">Repetila</span>
                <input
                  required
                  type="password"
                  minLength={8}
                  autoComplete="new-password"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  className={inputClass}
                />
              </label>
              {error && (
                <p role="alert" className="text-sm text-red-400">
                  {error}{" "}
                  {error.includes("venció") && (
                    <Link to="/recuperar" className="text-[#C7A15A] underline">
                      Pedir otro link
                    </Link>
                  )}
                </p>
              )}
              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-lg bg-[#C7A15A] px-6 py-3 font-bold text-[#101511] transition hover:opacity-90 disabled:cursor-wait disabled:opacity-60"
              >
                {submitting ? "Guardando…" : "Guardar contraseña"}
              </button>
            </form>
          )}
        </div>
      </Container>
    </main>
  );
}

export default ResetPassword;
