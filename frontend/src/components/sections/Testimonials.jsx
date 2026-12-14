import { Star, Quote, ExternalLink } from "lucide-react";
import Container from "../layout/Container";
import Section from "../ui/Section";
import Button from "../ui/Button";

const reviews = [
  {
    id: 1,
    name: "Sabrina M.",
    text: "Excelentes productos, de muy buena calidad. Mis preferidos son los mix, la granola y los pistachos.",
  },
  {
    id: 2,
    name: "Juan Manuel U.",
    text: "Excelente calidad. Los frutos secos son frescos y bien seleccionados.",
  },
  {
    id: 3,
    name: "Nadia R.",
    text: "De los mejores productos que he probado.",
  },
];

function Stars() {
  return (
    <div className="flex justify-center gap-1 text-[#C7A15A]">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star key={star} size={22} fill="currentColor" />
      ))}
    </div>
  );
}

function Testimonials() {
  return (
    <Section className="relative overflow-hidden bg-[#0B0F0C] text-[#F3EFE6]">
      <Container>
        <div className="mx-auto mb-14 max-w-4xl text-center">
          <span className="text-xs uppercase tracking-[0.35em] text-[#C7A15A]">
            Opiniones
          </span>

          <h2 className="mt-4 text-4xl font-bold md:text-5xl">
            Comé real. Lo dicen quienes ya lo probaron.
          </h2>

          <div className="mt-8 flex items-center justify-center gap-4">
            <span className="text-5xl font-bold">5.0</span>
            <Stars />
            <span className="text-lg text-[#B8B3A7]">
              22 opiniones en Google
            </span>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {reviews.map((review) => (
            <article
              key={review.id}
              className="rounded-3xl border border-[#C7A15A]/15 bg-[#182018]/80 p-8 text-center transition-all duration-300 hover:-translate-y-2 hover:border-[#C7A15A]/40 hover:shadow-2xl hover:shadow-[#C7A15A]/10"
            >
              <Stars />

              <p className="mt-4 text-[#9EAD82]">Opinión en Google</p>

              <h3 className="mt-3 text-2xl font-bold text-[#F3EFE6]">
                {review.name}
              </h3>

              <div className="mx-auto mt-6 h-px w-20 bg-[#C7A15A]/50" />

              <Quote className="mx-auto mt-6 text-[#C7A15A]" size={28} />

              <p className="mt-4 leading-relaxed text-[#F3EFE6]">
                {review.text}
              </p>
            </article>
          ))}
        </div>

        <div className="mt-12 flex justify-center">
          <Button
            variant="secondary"
            className="px-8"
            href="https://maps.app.goo.gl/XAbpg1BBFvmsjjqr6"
            target="_blank"
          >
            Ver opiniones en Google
            <ExternalLink size={18} />
          </Button>
        </div>
      </Container>
    </Section>
  );
}

export default Testimonials;
