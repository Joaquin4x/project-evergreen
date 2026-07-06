import Button from "../ui/Button";
import Container from "./Container";
import heroImage from "../../assets/hero-image.jpg";

function Hero() {
  return (
<section className="min-h-screen pt-24 bg-gradient-to-b from-[#101511] to-[#0B0F0C] text-[#F3EFE6] flex items-center">      <Container>
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <span className="text-[#C7A15A] uppercase tracking-[0.3em] text-sm">
              Project Evergreen
            </span>

            <h1 className="mt-6 text-6xl md:text-7xl font-bold leading-tight font-['Playfair_Display'] " >
{/*                La naturaleza, en su estado más honesto.  */}
            </h1>

            <p className="mt-6 text-lg text-[#B8B3A7] max-w-xl">
{/*               Descubrí una selección de frutos secos, semillas, granolas y mixes
              pensados para acompañar tu bienestar cada día. */}
            </p>

            <div className="mt-8 flex flex-col sm:flex-row gap-4">
              <Button>🌿 Explorar catálogo</Button>
              <Button variant="secondary">WhatsApp →</Button>
            </div>
          </div>

          <div className="relative">
            <img
              src={heroImage}
              alt="Frutos secos premium"
              className="rounded-3xl shadow-2xl w-full h-[500px] object-cover"
            />
          </div>
        </div>
      </Container>
    </section>
  );
}

export default Hero;
