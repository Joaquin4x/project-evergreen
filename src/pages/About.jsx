import { Link } from "react-router-dom";
import { CheckCircle } from "lucide-react";
import Container from "../components/layout/Container";
import Button from "../components/ui/Button";
import aboutImage from "../assets/about.avif";

const values = [
  {
    title: "Calidad sin concesiones",
    text: "Cada producto que entra al catálogo pasa por un filtro exigente. Si no cumple el estándar, no entra.",
  },
  {
    title: "Experiencia completa",
    text: "Packaging cuidado, compra simple y atención real antes y después del pedido.",
  },
  {
    title: "100% digital, 100% Uruguay",
    text: "Sin local físico ni horarios rígidos. Tu pedido donde estés, con envíos a todo el país.",
  },
];

function About() {
  return (
    <main className="bg-[#101511] pt-28 text-[#F3EFE6]">
      <section className="pb-24">
        <Container>
          <div className="grid overflow-hidden rounded-3xl border border-[#C7A15A]/10 bg-[#182018] lg:grid-cols-[0.9fr_1.1fr]">
            <img
              src={aboutImage}
              alt="Frutos secos Natural Chill"
              className="h-full min-h-[420px] w-full object-cover"
            />

            <div className="p-10 lg:p-16">
              <span className="inline-block w-full border border-[#C7A15A]/40 px-4 py-2 text-xs font-bold uppercase tracking-widest text-[#C7A15A]">
                Quiénes somos
              </span>

              <h1 className="mt-6 text-4xl font-bold leading-tight md:text-5xl">
                Naturaleza en su estado más{" "}
                <span className="italic text-[#9EAD82]">honesto.</span>
              </h1>

              <p className="mt-8 text-lg leading-relaxed text-[#B8B3A7]">
                Natural Chill nació de una convicción simple: comer bien no
                debería ser complicado ni caro.
              </p>

              <div className="my-8 h-px w-20 bg-[#C7A15A]" />

              <p className="text-lg leading-relaxed text-[#B8B3A7]">
                Somos una tienda digital especializada en frutos secos, semillas,
                granolas y alimentos naturales. Seleccionamos productos con
                criterio, cuidando calidad, frescura y experiencia de compra.
              </p>
            </div>
          </div>
        </Container>
      </section>

      <section className="border-y border-[#C7A15A]/10 bg-[#1B241C] py-24">
        <Container>
          <div className="mx-auto max-w-3xl text-center">
            <span className="text-xs uppercase tracking-[0.45em] text-[#C7A15A]">
              Nuestra historia
            </span>

            <blockquote className="mt-8 border-l-4 border-[#9EAD82] bg-[#101511]/40 p-8 text-xl italic leading-relaxed">
              “Somos una tienda 100% digital, especializada en frutos secos,
              semillas, granolas y alimentos naturales. Tu pedido llega a donde
              estés, cuando lo necesitás.”
            </blockquote>
          </div>
        </Container>
      </section>

      <section className="bg-[#243124] py-24">
        <Container>
          <div className="mb-14 text-center">
            <span className="text-xs uppercase tracking-[0.45em] text-[#C7A15A]">
              Lo que nos define
            </span>

            <h2 className="mt-5 text-3xl font-bold md:text-4xl">
              No somos un supermercado online.{" "}
              <span className="italic text-[#9EAD82]">
                Somos una marca con criterio.
              </span>
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {values.map((value) => (
              <article
                key={value.title}
                className="rounded-2xl border border-[#C7A15A]/20 bg-[#182018] p-8 text-center"
              >
                <CheckCircle className="mx-auto text-[#C7A15A]" size={32} />

                <h3 className="mt-6 font-bold uppercase text-[#C7A15A]">
                  {value.title}
                </h3>

                <p className="mt-5 leading-relaxed text-[#B8B3A7]">
                  {value.text}
                </p>
              </article>
            ))}
          </div>
        </Container>
      </section>

      <section className="bg-[#101511] py-24 text-center">
        <Container>
          <span className="text-xs uppercase tracking-[0.45em] text-[#C7A15A]">
            Nuestra promesa
          </span>

          <h2 className="mx-auto mt-5 max-w-3xl text-3xl font-bold md:text-4xl ">
            Creemos que la experiencia de compra importa tanto como el{" "}
            <span className="italic text-[#9EAD82]">producto.</span>
          </h2>
            <br />
          <p className="mx-auto mt-6  text-[#B8B3A7] justify-center">
            Cuidamos cada detalle porque creemos que eso hace la diferencia:
            desde la selección del producto hasta la atención final.
          </p>

          <Button href="/catalogo" className="mt-10">
            Explorá todos los productos
          </Button>
        </Container>
      </section>
    </main>
  );
}

export default About;