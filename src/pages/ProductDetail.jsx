import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, Minus, Plus } from "lucide-react";
import Container from "../components/layout/Container";
import Button from "../components/ui/Button";
import Badge from "../components/ui/Badge";
import { useCart } from "../pages/CartContext.jsx";
import { products } from "../data/products";

function ProductDetail() {
  const { id } = useParams();
  const [quantity, setQuantity] = useState(1);
  const [selectedSizeLabel, setSelectedSizeLabel] = useState("500g");
  const { addToCart } = useCart();
  const product = products.find((product) => product.id === Number(id));

  if (!product) {
    return (
      <main className="min-h-screen bg-[#101511] pt-28 text-[#F3EFE6]">
        <Container>
          <h1 className="text-4xl font-bold">Producto no encontrado</h1>
          <Link to="/catalogo" className="mt-6 inline-block text-[#C7A15A]">
            Volver al catálogo
          </Link>
        </Container>
      </main>
    );
  }

  const selectedSize =
    product.sizes?.find((size) => size.label === selectedSizeLabel) ||
    product.sizes?.[0];
  const handleAddToCart = () => {
    addToCart(product, selectedSize, quantity);
  };
  const decrease = () => {
    if (quantity > 1) setQuantity(quantity - 1);
  };

  const increase = () => {
    setQuantity(quantity + 1);
  };

  return (
    <main className="min-h-screen bg-[#101511] pt-28 pb-20 text-[#F3EFE6]">
      <Container>
        <Link
          to="/catalogo"
          className="mb-10 inline-flex items-center gap-2 text-[#B8B3A7] transition hover:text-[#C7A15A]"
        >
          <ArrowLeft size={18} />
          Volver al catálogo
        </Link>

        <section className="grid gap-16 lg:grid-cols-[1.25fr_0.75fr]">
          <div>
            <div className="overflow-hidden rounded-3xl bg-[#182018]">
              <img
                src={product.image}
                alt={product.title}
                className="h-[420px] w-full object-cover md:h-[560px] lg:h-[680px]"
              />
            </div>

            <p className="mt-8 max-w-2xl text-lg leading-relaxed text-[#9EAD82]">
              {product.description}
            </p>
          </div>

          <div className="self-start lg:sticky lg:top-32">
            {product.bestseller && <Badge>Más vendido</Badge>}

            <p className="mt-6 text-xs uppercase tracking-[0.35em] text-[#C7A15A]">
              {product.category}
            </p>

            <h1 className="mt-4 text-4xl font-bold leading-tight md:text-5xl">
              {product.title}
            </h1>

            <p className="mt-6 text-2xl font-bold">
              ${selectedSize?.price || product.price}
            </p>

            <div className="mt-8">
              <p className="mb-3 text-sm font-semibold text-[#B8B3A7]">
                Tamaño
              </p>

              <div className="flex flex-wrap gap-2 justify-center">
                {product.sizes?.map((size) => (
                  <button
                    key={size.label}
                    onClick={() => setSelectedSizeLabel(size.label)}
                    className={`border px-8 py-2 text-sm font-semibold transition ${
                      selectedSize?.label === size.label
                        ? "border-[#C7A15A] bg-[#C7A15A] text-[#101511]"
                        : "border-[#C7A15A]/30 text-[#F3EFE6] hover:border-[#C7A15A]"
                    }`}
                  >
                    {size.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-6">
              <p className="mb-3 text-sm font-semibold text-[#B8B3A7]">
                Cantidad
              </p>

              <div className="inline-flex items-center border border-[#C7A15A]/30">
                <button onClick={decrease} className="px-4 py-2">
                  <Minus size={16} />
                </button>

                <span className="px-4">{quantity}</span>

                <button onClick={increase} className="px-4 py-2">
                  <Plus size={16} />
                </button>
              </div>
            </div>

            <div className="mt-8 flex flex-col gap-4">
              <Button className="w-full py-4" onClick={handleAddToCart}>
                Agregar al carrito
              </Button>{" "}
              <Button variant="secondary" className="w-full py-4">
                Comprar ahora
              </Button>
            </div>

            <div className="mt-10">
              <h2 className="text-xl font-bold text-[#C7A15A]">Información</h2>

              <ul className="mt-4 space-y-2 text-[#9EAD82]">
                {(product.info || []).map((item) => (
                  <li key={item}>- {item}</li>
                ))}
              </ul>
            </div>

            <Button
              variant="secondary"
              className="mt-8 w-full"
              href="https://wa.me/59895826290"
              target="_blank"
            >
              ¿Tenés dudas? Escribinos al WhatsApp
            </Button>
          </div>
        </section>
      </Container>
    </main>
  );
}

export default ProductDetail;
