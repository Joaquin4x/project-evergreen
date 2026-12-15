import { availableUnits, saleUnitLabel } from "../utils/productUnits";
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, Minus, Plus } from "lucide-react";

import Container from "../components/layout/Container";
import Button from "../components/ui/Button";
import { useCart } from "./CartContext.jsx";
import { getProductById } from "../services/productService";

const images = import.meta.glob(
  "../assets/*",
  {
    eager: true,
    query: "?url",
    import: "default",
  }
);

function getImageUrl(imageUrl) {
  if (!imageUrl) return null;

  if (imageUrl.startsWith("http")) {
    return imageUrl;
  }

  const fileName = imageUrl.split("/").pop();

  const imageKey = Object.keys(images).find(
    (key) => key.split("/").pop() === fileName
  );

  return imageKey ? images[imageKey] : null;
}

function ProductDetail() {
  const { id } = useParams();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [quantity, setQuantity] = useState(1);

  const { addToCart } = useCart();

  useEffect(() => {
    async function loadProduct() {
      try {
        setLoading(true);
        setError(null);

        const data = await getProductById(id);

        setProduct(data);
      } catch (error) {
        console.error("Error cargando producto:", error);
        setError(error);
      } finally {
        setLoading(false);
      }
    }

    loadProduct();
  }, [id]);

  // -------------------------
  // CARGANDO
  // -------------------------

  if (loading) {
    return (
      <main className="min-h-screen bg-[#101511] pt-28 text-[#F3EFE6]">
        <Container>
          <p className="text-[#B8B3A7]">
            Cargando producto...
          </p>
        </Container>
      </main>
    );
  }

  // -------------------------
  // ERROR / PRODUCTO NO EXISTE
  // -------------------------

  // Un producto oculto desde el panel tampoco se muestra por URL directa.
  if (error || !product || !product.active) {
    return (
      <main className="min-h-screen bg-[#101511] pt-28 text-[#F3EFE6]">
        <Container>
          <h1 className="text-4xl font-bold">
            Producto no encontrado
          </h1>

          <Link
            to="/catalogo"
            className="mt-6 inline-block text-[#C7A15A]"
          >
            Volver al catálogo
          </Link>
        </Container>
      </main>
    );
  }

  // -------------------------
  // PRODUCTO
  // -------------------------

  const image = getImageUrl(product.imageUrl);
  const available = availableUnits(product);
  const unitLabel = saleUnitLabel(product);

  const decrease = () => {
    if (quantity > 1) {
      setQuantity(quantity - 1);
    }
  };

  const increase = () => {
    if (quantity < available) {
      setQuantity(quantity + 1);
    }
  };

  const handleAddToCart = () => {
    addToCart(product, null, quantity);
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

          {/* IMAGEN */}

          <div>
            <div className="overflow-hidden rounded-3xl bg-[#182018]">

              {image ? (
                <img
                  src={image}
                  alt={product.name}
                  className="h-[420px] w-full object-cover md:h-[560px] lg:h-[680px]"
                />
              ) : (
                <div className="flex h-[420px] items-center justify-center bg-[#222B22] text-gray-500 md:h-[560px] lg:h-[680px]">
                  Imagen no disponible
                </div>
              )}

            </div>

            <p className="mt-8 max-w-2xl text-lg leading-relaxed text-[#9EAD82]">
              {product.description}
            </p>
          </div>

          {/* INFORMACIÓN */}

          <div className="self-start lg:sticky lg:top-32">

            <p className="text-xs uppercase tracking-[0.35em] text-[#C7A15A]">
              {product.categoryName}
            </p>

            <h1 className="mt-4 text-4xl font-bold leading-tight md:text-5xl">
              {product.name}
            </h1>

            <p className="mt-6 text-2xl font-bold">
              ${product.price}
              {unitLabel && (
                <span className="ml-2 text-base font-normal text-[#B8B3A7]">
                  por {unitLabel}
                </span>
              )}
            </p>

            {/* STOCK */}

            <p className="mt-3 text-sm text-[#9EAD82]">
              Stock disponible: {available}{unitLabel && ` × ${unitLabel}`}
            </p>

            {/* CANTIDAD */}

            <div className="mt-8">

              <p className="mb-3 text-sm font-semibold text-[#B8B3A7]">
                Cantidad
              </p>

              <div className="inline-flex items-center border border-[#C7A15A]/30">

                <button
                  onClick={decrease}
                  disabled={quantity <= 1}
                  className="px-4 py-2 disabled:opacity-30"
                >
                  <Minus size={16} />
                </button>

                <span className="px-4">
                  {quantity}
                </span>

                <button
                  onClick={increase}
                  disabled={quantity >= available}
                  className="px-4 py-2 disabled:opacity-30"
                >
                  <Plus size={16} />
                </button>

              </div>

            </div>

            {/* BOTONES */}

            <div className="mt-8 flex flex-col gap-4">

              <Button
                className="w-full py-4"
                onClick={handleAddToCart}
                disabled={available <= 0}
              >
                {available > 0
                  ? "Agregar al carrito"
                  : "Sin stock"}
              </Button>

              <Button
                variant="secondary"
                className="w-full py-4"
              >
                Comprar ahora
              </Button>

            </div>

            {/* INFORMACIÓN */}

            <div className="mt-10">

              <h2 className="text-xl font-bold text-[#C7A15A]">
                Información
              </h2>

              <ul className="mt-4 space-y-2 text-[#9EAD82]">

                <li>
                  - Producto seleccionado
                </li>

                <li>
                  - Stock disponible: {available}{unitLabel && ` × ${unitLabel}`}
                </li>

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