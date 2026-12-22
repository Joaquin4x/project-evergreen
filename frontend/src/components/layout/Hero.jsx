import { useStore } from "../../context/StoreContext";
import Button from "../ui/Button";
import Container from "./Container";
import heroImage from "../../assets/IMAGE.avif";
import { m as motion } from "framer-motion";
import { CreditCard, Star, Truck } from "lucide-react";

function Hero() {
  const { store } = useStore();
  return (
    <section className="py-20 lg:py-28 pt-24 bg-gradient-to-b from-[#101511] to-[#0B0F0C] text-[#F3EFE6] flex items-center">
      <Container>
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
        >
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <span className="text-[#C7A15A] uppercase tracking-[0.3em] text-sm">
                Natural Chill
              </span>

              <h1 className="mt-6 text-5xl sm:text-6xl md:text-7xl font-bold leading-tight font-['Playfair_Display'] ">
                La naturaleza, en su estado más honesto.
              </h1>

              <p className="mx-auto mt-6 max-w-xl text-lg text-[#B8B3A7]">
                Descubrí una selección de frutos secos, semillas, granolas y
                mixes pensados para acompañar tu bienestar cada día.
              </p>

              <div className="mt-8 flex flex-col justify-center gap-4 sm:flex-row">
                <Button href="/catalogo">🌿 Explorar catálogo</Button>
                <Button
                  variant="secondary"
                  href={store.whatsappUrl}
                  target="_blank"
                >
                  WhatsApp →
                </Button>
              </div>

              <ul className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-3 text-sm text-[#B8B3A7]">
                <li className="flex items-center gap-2">
                  <Star size={16} className="fill-[#C7A15A] text-[#C7A15A]" aria-hidden="true" />
                  <span><strong className="text-[#F3EFE6]">5.0</strong> en Google</span>
                </li>
                <li className="flex items-center gap-2">
                  <Truck size={16} className="text-[#C7A15A]" aria-hidden="true" />
                  Envíos a todo Uruguay
                </li>
                <li className="flex items-center gap-2">
                  <CreditCard size={16} className="text-[#C7A15A]" aria-hidden="true" />
                  Mercado Pago o transferencia
                </li>
              </ul>
            </div>

            <div className="relative">
              <img
                src={heroImage}
                alt="Frutos secos premium"
                className="rounded-3xl shadow-2xl w-full h-[520px] object-cover"
              />
            </div>
          </div>
        </motion.div>
      </Container>
    </section>
  );
}

export default Hero;
