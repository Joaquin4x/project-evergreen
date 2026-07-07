import { useParams, Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import Container from "../components/layout/Container";
import Button from "../components/ui/Button";
import Badge from "../components/ui/Badge";
import { products } from "../data/products";

function ProductDetail() {
  const { id } = useParams();

  const product = products.find((product) => product.id === Number(id));

  if (!product) {
    return (
      <main className="min-h-screen bg-[#101511] pt-28 text-[#F3EFE6]">
        <Container>
          <h1 className="text-4xl font-bold">Producto no encontrado</h1>

          <Link
            to="/catalogo"
            className="mt-6 inline-block text-[#C7A15A] hover:underline"
          >
            Volver al catálogo
          </Link>
        </Container>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#101511] pt-28 text-[#F3EFE6]">
      <Container>
        <Link
          to="/catalogo"
          className="mb-10 inline-flex items-center gap-2 text-[#B8B3A7] transition hover:text-[#C7A15A]"
        >
          <ArrowLeft size={18} />
          Volver al catálogo
        </Link>

        <section className="grid gap-12 lg:grid-cols-2 lg:items-center">
          <div className="overflow-hidden rounded-3xl bg-[#182018]">
            <img
              src={product.image}
              alt={product.title}
              className="
  absolute
  inset-0
  h-full
  w-full
  object-cover
  scale-110
  transition-all
  duration-700
  group-hover:scale-120
"
            />
          </div>

          <div>
            {product.bestseller && <Badge>Más vendido</Badge>}

            <p className="mt-6 text-xs uppercase tracking-[0.35em] text-[#C7A15A]">
              {product.category}
            </p>

            <h1 className="mt-4 text-5xl font-bold leading-tight">
              {product.title}
            </h1>

            <p className="mt-4 text-lg text-[#B8B3A7]">{product.weight}</p>
            <br />
            <br />
            <br />
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-[#B8B3A7]">
              {product.description}
            </p>

            <div className="mt-8 text-4xl font-bold text-[#F3EFE6]">
              ${product.price}
            </div>

            <div className="mt-10 flex flex-col gap-4 sm:flex-row">
              <Button className="px-8 py-4">Agregar al carrito</Button>

              <Button
                variant="secondary"
                className="px-8 py-4"
                href="https://wa.me/59895826290"
                target="_blank"
              >
                Consultar por WhatsApp
              </Button>
            </div>
          </div>
        </section>
      </Container>
    </main>
  );
}

export default ProductDetail;
