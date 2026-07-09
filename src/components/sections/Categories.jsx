import { ArrowUpRight } from "lucide-react";
import Container from "../layout/Container";
import Section from "../ui/Section";

import semilla from "../../assets/CatSem.avif";
import mix from "../../assets/Mixes.avif";
import pistacho from "../../assets/PISTACHOS.avif";
import { motion } from "framer-motion";
const categories = [
  {
    id: 1,
    title: "Semillas",
    subtitle: "Para tu desayuno y bienestar.",
    image: semilla,
  },
  {
    id: 2,
    title: "Mixes",
    subtitle: "El snack que se adapta a vos.",
    image: mix,
  },
  {
    id: 3,
    title: "Pistachos",
    subtitle: "Lo mejor del catálogo.",
    image: pistacho,
  },
];

function Categories() {
  return (
    <Section className="bg-[#0B0F0C] text-[#F3EFE6]">
      <Container>
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <div className="mb-10">
            <span className="text-xs uppercase tracking-[0.35em] text-[#C7A15A]">
              Explorá
            </span>

            <h2 className="mt-3 text-5xl font-bold md:text-6xl">Categorías</h2>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {categories.map((category) => (
              <article
                key={category.id}
                className="group relative h-[520px] overflow-hidden rounded-2xl"
              >
                <img
                  src={category.image}
                  alt={category.title}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                />

                <div className="absolute inset-0 bg-black/45 transition duration-300 group-hover:bg-black/30" />

                <div className="absolute inset-x-0 bottom-0 p-8">
                  <h3 className="text-3xl font-bold uppercase">
                    {category.title}
                  </h3>

                  <p className="mt-3 max-w-xs text-sm uppercase leading-relaxed">
                    {category.subtitle}
                  </p>

                  <button className="mt-8 inline-flex items-center gap-3 rounded-full border border-[#F3EFE6]/60 bg-[#56613A]/80 px-5 py-2 font-semibold text-[#F3EFE6] transition hover:bg-[#C7A15A] hover:text-[#101511]">
                    Tienda
                    <ArrowUpRight size={18} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </motion.div>
      </Container>
    </Section>
  );
}

export default Categories;
