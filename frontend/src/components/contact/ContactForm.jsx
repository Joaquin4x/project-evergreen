import { useState } from "react";
import { CheckCircle, Mail } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa6";

const WHATSAPP_NUMBER = "59895826290";
const CONTACT_EMAIL = "naturalchilluy@gmail.com";

const REASONS = [
  "Consulta sobre productos",
  "Consulta sobre envío",
  "Pedido realizado",
  "Ventas por mayor",
  "Otro",
];

const EMPTY = { name: "", email: "", phone: "", reason: "", message: "" };

const fieldClass =
  "mt-2 w-full border border-[#C7A15A]/40 bg-transparent px-4 py-3 text-[#F3EFE6] outline-none transition placeholder:text-[#6F6B62] focus:border-[#C7A15A]";

function validate(form) {
  const errors = {};
  if (!form.name.trim()) errors.name = "Contanos tu nombre.";
  if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
    errors.email = "Revisá el email.";
  }
  if (form.phone.trim() && form.phone.replace(/\D/g, "").length < 8) {
    errors.phone = "Revisá el teléfono.";
  }
  if (!form.reason) errors.reason = "Elegí un motivo.";
  if (form.message.trim().length < 5) errors.message = "Escribinos tu consulta.";
  return errors;
}

function buildMessage(form) {
  const contact = [
    form.email.trim() && `Email: ${form.email.trim()}`,
    form.phone.trim() && `Teléfono: ${form.phone.trim()}`,
  ].filter(Boolean);

  const blocks = [
    `Hola! Soy ${form.name.trim()}.\nMotivo: ${form.reason}`,
    form.message.trim(),
    contact.join("\n"),
  ].filter(Boolean);

  return blocks.join("\n\n");
}

function Field({ label, error, children }) {
  return (
    <label className="block text-left">
      <span className="text-xs uppercase tracking-widest text-[#9EAD82]">{label}</span>
      {children}
      {error && <span className="mt-1.5 block text-sm text-red-300">{error}</span>}
    </label>
  );
}

/**
 * El sitio no tiene servidor de correo: el formulario arma el mensaje y lo abre
 * en WhatsApp (o en el programa de correo), listo para enviar.
 */
export default function ContactForm() {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [sentVia, setSentVia] = useState(null);

  function set(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  function send(channel) {
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    const text = buildMessage(form);
    if (channel === "whatsapp") {
      window.open(
        `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`,
        "_blank",
        "noopener,noreferrer",
      );
    } else {
      const subject = `${form.reason} · ${form.name.trim()}`;
      window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
    }
    setSentVia(channel);
  }

  if (sentVia) {
    return (
      <div className="rounded-3xl border border-[#C7A15A]/20 bg-[#182018] p-8 text-center">
        <CheckCircle className="mx-auto text-[#C7A15A]" size={48} />
        <h2 className="mt-4 text-2xl font-bold">¡Ya casi!</h2>
        <p className="mt-3 text-[#B8B3A7]">
          {sentVia === "whatsapp"
            ? "Abrimos WhatsApp con tu mensaje listo. Solo falta que toques enviar."
            : "Abrimos tu correo con el mensaje listo. Solo falta que lo envíes."}
        </p>
        <p className="mt-2 text-sm text-[#8F8A7F]">Te respondemos en menos de 2 horas en horario de atención.</p>
        <div className="mt-6 flex flex-col items-center gap-3">
          <button
            type="button"
            onClick={() => send(sentVia)}
            className="text-sm text-[#C7A15A] underline-offset-4 hover:underline"
          >
            ¿No se abrió? Intentar de nuevo
          </button>
          <button
            type="button"
            onClick={() => {
              setForm(EMPTY);
              setSentVia(null);
            }}
            className="text-sm text-[#B8B3A7] underline-offset-4 hover:text-[#F3EFE6] hover:underline"
          >
            Escribir otra consulta
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        send("whatsapp");
      }}
      className="rounded-3xl border border-[#C7A15A]/20 bg-[#182018] p-8"
    >
      <span className="text-xs uppercase tracking-[0.45em] text-[#C7A15A]">Formulario de contacto</span>

      <p className="mt-4 text-[#B8B3A7]">
        Completá tus datos y te respondemos en menos de 2 horas en horario de atención.
      </p>

      <div className="mt-8 grid gap-5 md:grid-cols-2">
        <Field label="Nombre *" error={errors.name}>
          <input
            className={fieldClass}
            value={form.name}
            onChange={(e) => set("name", e.target.value)}
            autoComplete="name"
          />
        </Field>
        <Field label="Email" error={errors.email}>
          <input
            type="email"
            className={fieldClass}
            value={form.email}
            onChange={(e) => set("email", e.target.value)}
            autoComplete="email"
            placeholder="Opcional"
          />
        </Field>
        <div className="md:col-span-2">
          <Field label="Teléfono" error={errors.phone}>
            <input
              type="tel"
              className={fieldClass}
              value={form.phone}
              onChange={(e) => set("phone", e.target.value)}
              autoComplete="tel"
              placeholder="Opcional"
            />
          </Field>
        </div>
        <div className="md:col-span-2">
          <Field label="Motivo *" error={errors.reason}>
            <select className={`${fieldClass} bg-[#182018]`} value={form.reason} onChange={(e) => set("reason", e.target.value)}>
              <option value="">Elegí una opción</option>
              {REASONS.map((reason) => (
                <option key={reason} value={reason}>
                  {reason}
                </option>
              ))}
            </select>
          </Field>
        </div>
        <div className="md:col-span-2">
          <Field label="Mensaje *" error={errors.message}>
            <textarea
              className={`${fieldClass} h-36 resize-none`}
              value={form.message}
              onChange={(e) => set("message", e.target.value)}
            />
          </Field>
        </div>
      </div>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <button
          type="submit"
          className="flex items-center justify-center gap-2 rounded-full bg-[#25D366] px-8 py-3 font-bold text-[#0B2914] transition hover:opacity-90"
        >
          <FaWhatsapp size={20} />
          Enviar por WhatsApp
        </button>
        <button
          type="button"
          onClick={() => send("email")}
          className="flex items-center justify-center gap-2 rounded-full border border-[#C7A15A] px-8 py-3 font-bold text-[#C7A15A] transition hover:bg-[#C7A15A] hover:text-[#101511]"
        >
          <Mail size={18} />
          Enviar por email
        </button>
      </div>
    </form>
  );
}
