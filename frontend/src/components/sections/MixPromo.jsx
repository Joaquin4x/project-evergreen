import { m as motion } from "framer-motion";
import { ArrowRight, Scale, ShoppingBag, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";

import Container from "../layout/Container";
import Section from "../ui/Section";
import mixImage from "../../assets/MixPremium.jpg";
import { MAX_MIX_GRAMS } from "../../utils/mixRecipes";

const steps = [
  {
    icon: Sparkles,
    title: "Elegí tus favoritos",
    text: "Los frutos secos que más te gustan. Empezá de cero o con una receta.",
  },
  {
    icon: Scale,
    title: "Ajustá las cantidades",
    text: `Vos decidís cuánto de cada uno, hasta ${MAX_MIX_GRAMS} g por frasco.`,
  },
  {
    icon: ShoppingBag,
    title: "Recibilo en tu casa",
    text: "Te lo enviamos a todo Uruguay o lo retirás sin costo.",
  },
];

/** Invita a usar el armador de mixes, lo que distingue a la tienda. */
function MixPromo() {
  return (
    <Section className="bg-[#101511] text-[#F3EFE6]">
      <Container>
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="grid items-center gap-12 overflow-hidden rounded-3xl border border-[#C7A15A]/15 bg-[#182018] p-6 sm:p-10 lg:grid-cols-[0.9fr_1.1fr] lg:p-14"
        >
          <div className="relative">
            <img loading="lazy"
              src={mixImage}
              alt="Mix de frutos secos Natural Chill"
              loading="lazy"
              className="h-[360px] w-full rounded-2xl object-cover sm:h-[440px]"
            />
            <span className="absolute left-4 top-4 rounded-full bg-[#101511]/85 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#C7A15A] backdrop-blur">
              A tu medida
            </span>
          </div>

          <div className="text-left">
            <span className="text-xs uppercase tracking-[0.35em] text-[#C7A15A]">
              Mezcla personalizada
            </span>
            <h2 className="mt-4 text-4xl font-bold md:text-5xl">
              Armá tu propio mix
            </h2>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-[#B8B3A7]">
              ¿Más almendras y sin pasas? Combiná los frutos secos que te gustan,
              en las cantidades que quieras.
            </p>

            <ol className="mt-8 space-y-5">
              {steps.map(({ icon: Icon, title, text }, index) => (
                <li key={title} className="flex gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#C7A15A]/30 bg-[#101511] text-[#C7A15A]">
                    <Icon size={20} aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-semibold">
                      <span className="text-[#C7A15A]">{index + 1}.</span> {title}
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-[#B8B3A7]">{text}</p>
                  </div>
                </li>
              ))}
            </ol>

            <Link
              to="/armar-mix"
              className="mt-10 inline-flex items-center gap-2 rounded-full bg-[#C7A15A] px-7 py-3 font-semibold text-[#101511] transition hover:gap-3 hover:opacity-90"
            >
              Armar mi mix
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </div>
        </motion.div>
      </Container>
    </Section>
  );
}

export default MixPromo;
