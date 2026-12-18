import { useStore } from "../context/StoreContext";
import { Mail, Clock } from "lucide-react";
import { FaInstagram } from "react-icons/fa";
import Container from "../components/layout/Container";
import Button from "../components/ui/Button";
import ContactForm from "../components/contact/ContactForm";

function Contact() {
  const { store } = useStore();
  return (
    <main className="bg-[#101511] pt-28 text-[#F3EFE6]">
      <section className="pb-20">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[1fr_0.7fr] lg:items-center">
            <div>
              <span className="text-xs uppercase tracking-[0.45em] text-[#C7A15A]">
                Natural Chill · Uruguay
              </span>

              <h1 className="mt-4 text-5xl font-bold md:text-6xl">
                Contacto
              </h1>
              <p className="mt-5 max-w-2xl text-lg leading-relaxed text-[#B8B3A7]">
                Estamos para ayudarte. Escribinos por WhatsApp para una respuesta
                inmediata o completá el formulario y te respondemos a la brevedad.
              </p>
            </div>

            <div className="rounded-3xl border border-[#C7A15A]/10 bg-[#182018] p-8 text-center">
              <Clock className="mx-auto text-[#C7A15A]" size={34} />

              <span className="mt-5 block text-xs uppercase tracking-[0.35em] text-[#C7A15A]">
                Tiempo de respuesta
              </span>

              <p className="mt-3 text-5xl font-bold text-[#9EAD82]">
                &lt; 2 hs
              </p>

              <p className="mt-3 text-[#B8B3A7]">
                En horario de atención
              </p>
            </div>
          </div>
        </Container>
      </section>

      <section className="border-y border-[#C7A15A]/10 bg-[#1B241C] py-20">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
            <div>
              <span className="text-xs uppercase tracking-[0.45em] text-[#C7A15A]">
                Canales de contacto
              </span>

              <div className="mt-10 rounded-3xl border border-[#C7A15A]/20 bg-[#182018] p-8">
                <span className="inline-block bg-[#9EAD82]/20 px-4 py-1 text-xs uppercase tracking-widest text-[#9EAD82]">
                  Canal principal
                </span>

                <h2 className="mt-6 text-3xl font-bold">WhatsApp</h2>

                <p className="mt-4 text-[#B8B3A7]">
                  La forma más rápida de contactarnos. Consultas sobre productos,
                  pedidos, envíos o lo que necesités.
                </p>

                <p className="mt-6 text-[#9EAD82]">{store.whatsapp}</p>

                <Button
                  href={store.whatsappUrl}
                  target="_blank"
                  className="mt-6 w-full"
                >
                  Escribinos ahora
                </Button>
              </div>

              <div className="grid grid-cols-2 border-x border-b border-[#C7A15A]/20">
                <a
                  href={`https://www.instagram.com/${store.instagram}/`}
                  target="_blank"
                  rel="noreferrer"
                  className="border-r border-[#C7A15A]/20 p-6 transition hover:bg-[#182018]"
                >
                  <FaInstagram className="text-[#C7A15A]" size={28} />
                  <p className="mt-4 font-bold">Instagram</p>
                  <p className="text-sm text-[#B8B3A7]">@{store.instagram}</p>
                </a>

                <a
                  href={`mailto:${store.email}`}
                  className="p-6 transition hover:bg-[#182018]"
                >
                  <Mail className="text-[#C7A15A]" />
                  <p className="mt-4 font-bold">Email</p>
                  <p className="text-sm text-[#B8B3A7]">
                    {store.email}
                  </p>
                </a>
              </div>

              <div className="mt-10 rounded-3xl border border-[#C7A15A]/10 bg-[#182018] p-8">
                <span className="text-xs uppercase tracking-[0.35em] text-[#C7A15A]">
                  Horario de atención
                </span>

                <div className="mt-6 space-y-3 text-[#B8B3A7]">
                  <div className="flex justify-between">
                    <span>Lunes a Viernes</span>
                    <span>9:00 — 20:00</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Sábados</span>
                    <span>10:00 — 16:00</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Domingos</span>
                    <span className="text-[#F3EFE6]">Cerrado</span>
                  </div>
                </div>
              </div>
            </div>

            <ContactForm />
          </div>
        </Container>
      </section>
    </main>
  );
}

export default Contact;
