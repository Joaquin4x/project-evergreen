import { useState } from "react";
import { Link } from "react-router-dom";
import { MailCheck, KeyRound } from "lucide-react";
import Container from "../components/layout/Container";
import { forgotPassword } from "../services/authService";
import { apiErrorMessage } from "../services/orderService";

const inputClass =
  "w-full rounded-lg border border-[#C7A15A]/20 bg-[#101511] px-4 py-3 text-base outline-none focus:border-[#C7A15A]";

/** Pide el link para elegir una contraseña nueva. No dice si el email tiene cuenta. */
function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await forgotPassword(email.trim());
      setSent(true);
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
            {sent ? <MailCheck size={26} /> : <KeyRound size={26} />}
          </span>
          <p className="mt-6 text-xs uppercase tracking-[0.35em] text-[#C7A15A]">Tu cuenta</p>
          <h1 className="mt-2 text-4xl font-bold">{sent ? "Revisá tu email" : "Recuperar contraseña"}</h1>

          {sent ? (
            <div className="mt-6 rounded-3xl border border-[#C7A15A]/10 bg-[#182018] p-6 sm:p-8">
              <p className="text-[#D9D4C7]">
                Si <strong className="text-[#F3EFE6]">{email.trim()}</strong> tiene una cuenta, te mandamos un link
                para elegir una contraseña nueva. Vale por una hora.
              </p>
              <p className="mt-3 text-sm text-[#B8B3A7]">
                ¿No llega? Fijate en spam o promociones, o{" "}
                <button type="button" onClick={() => setSent(false)} className="text-[#C7A15A] hover:underline">
                  probá con otro email
                </button>
                .
              </p>
            </div>
          ) : (
            <>
              <p className="mt-3 text-[#B8B3A7]">
                Escribí el email de tu cuenta y te mandamos un link para elegir una contraseña nueva.
              </p>
              <form
                onSubmit={handleSubmit}
                className="mt-6 space-y-4 rounded-3xl border border-[#C7A15A]/10 bg-[#182018] p-6 shadow-xl shadow-black/20 sm:p-8"
              >
                <label className="block text-sm">
                  <span className="mb-1.5 block text-[#B8B3A7]">Email</span>
                  <input
                    required
                    type="email"
                    autoComplete="email"
                    maxLength={150}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={inputClass}
                  />
                </label>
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
                  {submitting ? "Enviando…" : "Mandarme el link"}
                </button>
              </form>
            </>
          )}

          <p className="mt-5 text-center text-sm">
            <Link to="/ingresar" className="text-[#C7A15A] hover:underline">
              Volver a ingresar
            </Link>
          </p>
        </div>
      </Container>
    </main>
  );
}

export default ForgotPassword;
