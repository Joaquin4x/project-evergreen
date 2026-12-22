import { Leaf, Truck, MessageCircle } from "lucide-react";
import Container from "../layout/Container";
import Section from "../ui/Section";
import Button from "../ui/Button";
import essenceImage from "../../assets/Conocenos.avif";

const benefits = [
  {
    id: 1,
    icon: Leaf,
    title: "Calidad Premium",
    text: "Seleccionamos cuidadosamente cada producto para ofrecer frescura, sabor y confianza en cada compra.",
  },
  {
    id: 2,
    icon: Truck,
    title: "Envíos a todo Uruguay",
    text: "Recibí tus productos donde estés, con una experiencia de compra simple, rápida y segura.",
  },
  {
    id: 3,
    icon: MessageCircle,
    title: "Atención personalizada",
    text: "Te ayudamos a elegir los productos ideales según tus gustos, necesidades y objetivos.",
  },
];

function Benefits() {
  return (
    <Section className="bg-[#101511] text-[#F3EFE6]">
      <Container>
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div className="overflow-hidden rounded-3xl">
            <img loading="lazy"
              src={essenceImage}
              alt="Frutos secos seleccionados"
              className="h-[420px] w-full object-cover"
            />
          </div>

          <div>
            <span className="text-xs uppercase tracking-[0.35em] text-[#C7A15A]">
              Nuestra esencia
            </span>

            <h2 className="mt-4 text-4xl font-bold md:text-5xl">
              ¿Por qué hacemos esto?
            </h2>
            <p className="mt-6 text-lg leading-relaxed text-[#B8B3A7]">
              Natural Chill nació de algo simple: comer real no tiene por qué
              ser complicado. Creemos que una buena alimentación empieza por
              ingredientes de calidad.
            </p>

            <p className="mt-4 text-lg leading-relaxed text-[#B8B3A7]">
              Por eso seleccionamos cuidadosamente cada fruto seco, semilla y
              granola, priorizando frescura, sabor y transparencia.
            </p>

            <Button href="/nosotros" variant="secondary" className="mt-8">
              Conocer Natural Chill
            </Button>
          </div>
        </div>

        <div className="mt-20 grid gap-6 md:grid-cols-3">
          {benefits.map((benefit) => {
            const Icon = benefit.icon;

            return (
              <article
                key={benefit.id}
                className="rounded-2xl border border-[#C7A15A]/10 bg-[#182018] p-8 transition-all duration-300 hover:-translate-y-2 hover:border-[#C7A15A]/40 hover:shadow-2xl hover:shadow-[#C7A15A]/10"
              >
                <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-full bg-[#C7A15A]/10 text-[#C7A15A]">
                  <Icon size={24} />
                </div>

                <h3 className="text-2xl font-bold">{benefit.title}</h3>

                <p className="mt-4 leading-relaxed text-[#B8B3A7]">
                  {benefit.text}
                </p>
              </article>
            );
          })}
        </div>
      </Container>
    </Section>
  );
}

export default Benefits;